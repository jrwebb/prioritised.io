/*
 * Prioritised.io accounts: optional sign-in so Siftr and Spottr work can be picked up on any device.
 * The browser copy stays the working copy. When someone is signed in, each save is also sent to
 * their account a moment later. Nothing loads from Supabase until a visitor signs in.
 *
 * A tool calls PrioritisedAccount.mount(element, options) once, then PrioritisedAccount.saved(data)
 * after every local save. See the options below.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://fkbkztfuixncadzmospz.supabase.co';
  // A publishable key is meant to be public. Each person can only read and write their own rows.
  var SUPABASE_KEY = 'sb_publishable_WT_X9lelgViZwBUOEs1tcA_fGmmLMwb';
  var LIB = '/assets/vendor/supabase-2.120.0.js';
  var TOKEN_KEY = 'sb-fkbkztfuixncadzmospz-auth-token';
  var TABLE = 'tool_saves';
  var MAX_BYTES = 10 * 1024 * 1024;
  var PROVIDERS = ['google'];

  var opts = null;      // { tool, toolName, getLocal, applyRemote, onSignedOut, buttonClass, accent }
  var client = null;
  var user = null;
  var status = 'idle';  // idle | empty | saving | saved | error | toobig
  var timer = null;
  var queued = null;
  var reconciledFor = null;
  var els = {};

  // ---------- helpers ----------
  // Anonymous usage counts (see /assets/analytics.js). Never sends who signed in.
  function track(event, props) {
    if (window.prioritisedTrack) window.prioritisedTrack(event, Object.assign({ tool: opts ? opts.tool : null }, props || {}));
  }
  var arrivedWithToken = false;
  function $(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'on') for (var ev in attrs.on) n.addEventListener(ev, attrs.on[ev]);
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  // Key order is not kept by the database, so compare a sorted form.
  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  function hash(v) {
    var s = canon(v), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return s.length + ':' + h;
  }
  function stateKey() { return 'prioritised_sync_' + opts.tool; }
  function readState() { try { var s = JSON.parse(localStorage.getItem(stateKey())); return s && user && s.user === user.id ? s : null; } catch (e) { return null; } }
  function writeState(at, h) { try { localStorage.setItem(stateKey(), JSON.stringify({ user: user.id, at: at, hash: h })); } catch (e) { } }
  function clearState() { try { localStorage.removeItem(stateKey()); } catch (e) { } }
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  function hasToken() {
    try { if (localStorage.getItem(TOKEN_KEY)) return true; } catch (e) { }
    return /access_token=|error_description=/.test(location.hash) || /[?&]code=/.test(location.search);
  }

  // ---------- Supabase ----------
  var loading = null;
  function ready() {
    if (client) return Promise.resolve(client);
    if (!loading) loading = new Promise(function (resolve, reject) {
      if (window.supabase && window.supabase.createClient) return resolve();
      var s = $('script', { src: LIB });
      s.onload = resolve;
      s.onerror = function () { loading = null; reject(new Error('Could not load sign-in. Check your connection and try again.')); };
      document.head.appendChild(s);
    }).then(function () {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: TOKEN_KEY }
      });
      client.auth.onAuthStateChange(function (event, session) {
        var next = session ? session.user : null;
        var was = user;
        user = next;
        if (user && (!was || was.id !== user.id)) setTimeout(reconcile, 0);
        if (user && !was && arrivedWithToken) { arrivedWithToken = false; track('signed_in'); }
        if (!user) { reconciledFor = null; status = 'idle'; }
        renderButton();
        if (opts.onAuthChange && !!was !== !!user) opts.onAuthChange(!!user);
      });
      return client;
    });
    return loading;
  }

  function urlError() {
    var m = location.hash.match(/error_description=([^&]+)/);
    if (!m) return null;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    var msg = decodeURIComponent(m[1].replace(/\+/g, ' '));
    return /expired|invalid/i.test(msg) ? 'That sign-in link has expired or was already used. Ask for a new one.' : msg;
  }

  // Runs once per sign-in: decide whether this device or the account has the work to keep.
  function reconcile() {
    if (!user || reconciledFor === user.id) return;
    reconciledFor = user.id;
    setStatus('saving');
    client.from(TABLE).select('data, updated_at').eq('tool', opts.tool).maybeSingle().then(function (res) {
      if (res.error) { setStatus('error'); return; }
      var remote = res.data;
      var local = opts.getLocal();
      var st = readState();
      if (!remote) { if (local) upload(local); else setStatus('empty'); return; }
      var rh = hash(remote.data);
      if (!local) { apply(remote, rh); return; }
      var lh = hash(local);
      if (lh === rh) { writeState(remote.updated_at, rh); setStatus('saved'); return; }
      if (st) {
        var localChanged = lh !== st.hash, remoteChanged = remote.updated_at !== st.at;
        if (!localChanged && remoteChanged) { apply(remote, rh); return; }
        if (localChanged && !remoteChanged) { upload(local); return; }
      }
      setStatus('idle');
      askWhich(remote, local);
    });
  }

  function apply(remote, rh) {
    writeState(remote.updated_at, rh);
    opts.applyRemote(remote.data);
    setStatus('saved');
  }

  function upload(data) {
    if (!user || !data) return Promise.resolve();
    var h = hash(data);
    var st = readState();
    if (st && st.hash === h) { setStatus('saved'); return Promise.resolve(); }
    var body = JSON.stringify(data);
    if (body.length > MAX_BYTES) { setStatus('toobig'); return Promise.resolve(); }
    setStatus('saving');
    var at = new Date().toISOString();
    return client.from(TABLE)
      .upsert({ user_id: user.id, tool: opts.tool, data: data, updated_at: at }, { onConflict: 'user_id,tool' })
      .then(function (res) {
        if (res.error) { setStatus('error'); return; }
        writeState(at, h);
        setStatus('saved');
      }, function () { setStatus('error'); });
  }

  function flush() {
    if (!timer) return Promise.resolve();
    clearTimeout(timer); timer = null;
    var d = queued; queued = null;
    return upload(d);
  }

  // ---------- UI ----------
  var CSS = [
    '.pa-wrap{position:relative;display:inline-flex}',
    '.pa-btn{white-space:nowrap}',
    '.pa-wrap .pa-btn.pa-avatar{position:relative;width:36px;height:36px;padding:0;justify-content:center;border-radius:50%;border:1px solid transparent;background:var(--pa-pale);color:var(--pa-accent);font-size:.95rem;font-weight:700;letter-spacing:0;text-transform:none}',
    '.pa-wrap .pa-btn.pa-avatar:hover,.pa-wrap .pa-btn.pa-avatar[aria-expanded=true]{border-color:var(--pa-accent);background:var(--pa-pale)}',
    '.pa-badge{position:absolute;top:-2px;right:-2px;width:10px;height:10px;border-radius:50%;background:#D00000;border:2px solid #fff}',
    '.pa-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:60;width:280px;background:#fff;border:1px solid #e6e6e6;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.12),0 2px 6px rgba(0,0,0,.06);padding:6px;font-size:.9rem;line-height:1.4;text-align:left}',
    '.pa-menu[hidden]{display:none}',
    '.pa-who{padding:10px 12px 8px;overflow-wrap:anywhere}',
    '.pa-who b{display:block;font-weight:600}',
    '.pa-who span{display:block;color:#555;font-size:.8rem;margin-top:2px}',
    '.pa-item{display:block;width:100%;text-align:left;border-radius:8px;padding:10px 12px;font-weight:500;background:none;border:0;cursor:pointer;font:inherit;color:inherit}',
    '.pa-item:hover{background:var(--pa-pale)}',
    '.pa-item.danger{color:#D00000;position:relative;margin-top:6px}',
    '.pa-item.danger::before{content:"";position:absolute;left:6px;right:6px;top:-4px;border-top:1px solid #ddd}',
    '.pa-dlg{border:1px solid #e6e6e6;border-radius:12px;box-shadow:0 24px 64px rgba(0,0,0,.2);padding:0;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 24px);color:#000;background:#fff;font-size:15px;line-height:1.5}',
    '.pa-dlg::backdrop{background:rgba(0,0,0,.45)}',
    '.pa-in{padding:24px;display:grid;gap:16px}',
    '.pa-in h2{margin:0;font-size:1.15rem;line-height:1.3;font-weight:700;letter-spacing:0;text-transform:none}',
    '.pa-in p{margin:0}',
    '.pa-muted{color:#555;font-size:.85rem}.pa-muted a{color:inherit}',
    '.pa-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:8px;border:0;background:none;cursor:pointer;font-size:20px;line-height:1;color:#555}',
    '.pa-x:hover{background:#f2f2f2;color:#000}',
    '.pa-full{display:flex;width:100%;align-items:center;justify-content:center;gap:10px;border:1px solid #d6d6d6;border-radius:8px;background:#fff;padding:11px 14px;font:inherit;font-weight:600;cursor:pointer;color:#000}',
    '.pa-full:hover{border-color:#000}',
    '.pa-full.solid{background:#000;border-color:#000;color:#fff}',
    '.pa-full.solid:hover{background:#333}',
    '.pa-full.danger{background:#D00000;border-color:#D00000;color:#fff}',
    '.pa-full[disabled]{opacity:.6;cursor:default}',
    '.pa-or{display:flex;align-items:center;gap:12px;color:#555;font-size:.8rem}',
    '.pa-or::before,.pa-or::after{content:"";flex:1;border-top:1px solid #ddd}',
    '.pa-field{display:grid;gap:6px;font-size:.85rem;font-weight:600}',
    '.pa-field input{width:100%;border:1px solid #8c8c8c;border-radius:8px;padding:10px 12px;font:inherit;font-weight:400;box-sizing:border-box}',
    '.pa-field input:focus{border-color:#000;outline:none}',
    '.pa-msg{font-size:.85rem;color:#D00000}',
    '.pa-msg:empty{display:none}',
    '.pa-choice{display:grid;gap:4px;text-align:left;width:100%;border:1px solid #d6d6d6;border-radius:8px;background:#fff;padding:12px 14px;cursor:pointer;font:inherit;color:#000}',
    '.pa-choice:hover{border-color:#000;background:var(--pa-pale)}',
    '.pa-choice b{font-weight:600}',
    '.pa-choice span{color:#555;font-size:.85rem}',
    '.pa-done{background:var(--pa-pale);border-left:4px solid var(--pa-accent);padding:12px 14px;border-radius:0 8px 8px 0}',
    '@media(max-width:600px){.pa-btn .pa-long{display:none}.pa-menu{position:fixed;left:12px;right:12px;top:var(--pa-top,64px);width:auto}}'
  ].join('');

  function injectCss() {
    if (document.getElementById('pa-css')) return;
    document.head.appendChild($('style', { id: 'pa-css', text: CSS }));
  }

  function setStatus(s) { status = s; renderButton(); }

  function statusText() {
    if (status === 'saving') return 'Saving…';
    if (status === 'error') return 'Not saved to your account. Retrying when you next make a change.';
    if (status === 'toobig') return 'Too large to save to your account (over 10 MB). Saved in this browser only.';
    if (status === 'empty') return 'Nothing saved yet. Your own ' + opts.toolName + ' work saves here automatically. Examples and demos don’t.';
    var st = readState();
    return st ? 'Saved to your account ' + when(st.at) : 'Signed in';
  }

  function renderButton() {
    if (!els.btn) return;
    var b = els.btn;
    b.textContent = '';
    if (!user) {
      b.classList.remove('pa-avatar');
      b.appendChild($('span', {}, ['Sign in', $('span', { class: 'pa-long', text: ' to save' })]));
      b.setAttribute('aria-label', 'Sign in to save across devices');
      b.removeAttribute('aria-expanded');
      els.menu.hidden = true;
      return;
    }
    // Signed in: a round account icon with the person's initial, not a pill that reads like a Save button.
    // Saving status lives in the menu; a red dot flags a failed save.
    var bad = status === 'error' || status === 'toobig';
    var label = (status === 'idle' || status === 'empty') ? 'Signed in' : status === 'saving' ? 'Saving' : bad ? 'Not saved' : 'Saved';
    b.classList.add('pa-avatar');
    b.appendChild($('span', { 'aria-hidden': 'true', text: ((user.email || '?').trim()[0] || '?').toUpperCase() }));
    if (bad) b.appendChild($('span', { class: 'pa-badge', 'aria-hidden': 'true' }));
    b.setAttribute('aria-label', 'Account menu. ' + label);
    b.setAttribute('aria-expanded', els.menu.hidden ? 'false' : 'true');
    els.who.textContent = '';
    els.who.appendChild($('b', { text: user.email || 'Signed in' }));
    els.who.appendChild($('span', { text: statusText() }));
  }

  function toggleMenu(open) {
    els.menu.hidden = open === undefined ? !els.menu.hidden : !open;
    // On narrow screens the menu spans the screen under the header rather than hanging off the icon
    if (!els.menu.hidden) els.menu.style.setProperty('--pa-top', Math.round(els.btn.getBoundingClientRect().bottom + 8) + 'px');
    els.btn.setAttribute('aria-expanded', els.menu.hidden ? 'false' : 'true');
  }

  function dialog(build) {
    var d = $('dialog', { class: 'pa-dlg' });
    d.style.setProperty('--pa-accent', opts.accent);
    d.style.setProperty('--pa-pale', opts.pale);
    var inner = $('div', { class: 'pa-in' });
    d.appendChild($('button', { type: 'button', class: 'pa-x', 'aria-label': 'Close', text: '×', on: { click: function () { d.close(); } } }));
    d.appendChild(inner);
    d.addEventListener('close', function () { d.remove(); });
    build(inner, d);
    document.body.appendChild(d);
    d.showModal();
    return d;
  }

  var GOOGLE_SVG = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

  function redirectUrl() { return location.origin + location.pathname; }

  function openSignIn(errorText) {
    dialog(function (box, d) {
      box.appendChild($('h2', { text: 'Save your work across devices' }));
      box.appendChild($('p', { text: 'Sign in to pick up your Siftr and Spottr work on any device. Both tools still work without an account.' }));
      var msg = $('p', { class: 'pa-msg', role: 'alert', text: errorText || '' });
      if (PROVIDERS.indexOf('google') > -1) {
        var g = $('button', { type: 'button', class: 'pa-full' });
        g.innerHTML = GOOGLE_SVG + '<span>Continue with Google</span>';
        g.addEventListener('click', function () {
          g.disabled = true; msg.textContent = '';
          track('sign_in_started', { method: 'google' });
          ready().then(function () {
            return client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectUrl() } });
          }).then(function (res) { if (res && res.error) throw res.error; }).catch(function (e) { g.disabled = false; msg.textContent = e.message || 'Something went wrong. Try again.'; });
        });
        box.appendChild(g);
        box.appendChild($('div', { class: 'pa-or', text: 'or' }));
      }
      var input = $('input', { type: 'email', id: 'pa-email', autocomplete: 'email', required: 'required', placeholder: 'you@company.com' });
      var send = $('button', { type: 'submit', class: 'pa-full solid', text: 'Email me a sign-in link' });
      var form = $('form', { class: 'pa-in', style: 'padding:0' }, [
        $('label', { class: 'pa-field', for: 'pa-email' }, ['Email', input]),
        send
      ]);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = input.value.trim();
        if (!email) return;
        send.disabled = true; msg.textContent = '';
        track('sign_in_started', { method: 'email' });
        ready().then(function () {
          return client.auth.signInWithOtp({ email: email, options: { emailRedirectTo: redirectUrl() } });
        }).then(function (res) {
          if (res.error) throw res.error;
          form.replaceWith($('div', { class: 'pa-done' }, [
            $('p', {}, [$('b', { text: 'Check your inbox. ' }), 'We sent a sign-in link to ' + email + '. It works once, for an hour.'])
          ]));
        }).catch(function (e) {
          send.disabled = false;
          msg.textContent = /rate|too many/i.test(e.message || '') ? 'Too many sign-in emails just now. Wait a minute and try again.' : (e.message || 'Something went wrong. Try again.');
        });
      });
      box.appendChild(form);
      box.appendChild(msg);
      box.appendChild($('p', { class: 'pa-muted' }, ['We keep your email and the work you save. Nothing else. Delete it whenever you like. ', $('a', { href: '/privacy/', text: 'Privacy' })]));
      setTimeout(function () { input.focus(); }, 0);
    });
  }

  function askWhich(remote, local) {
    dialog(function (box, d) {
      var decided = false;
      box.appendChild($('h2', { text: 'Which version do you want to keep?' }));
      box.appendChild($('p', { text: 'This device has different ' + opts.toolName + ' work from the version saved to your account.' }));
      box.appendChild($('button', { type: 'button', class: 'pa-choice', autofocus: 'autofocus', on: { click: function () { decided = true; d.close(); apply(remote, hash(remote.data)); } } }, [
        $('b', { text: 'Use the saved version' }),
        $('span', { text: 'Saved to your account ' + when(remote.updated_at) + '. Replaces the work on this device.' })
      ]));
      box.appendChild($('button', { type: 'button', class: 'pa-choice', on: { click: function () { decided = true; d.close(); upload(opts.getLocal() || local); } } }, [
        $('b', { text: 'Keep this device’s work' }),
        $('span', { text: 'Replaces the version saved to your account.' })
      ]));
      d.addEventListener('close', function () {
        // Closing without choosing leaves both copies alone and asks again next time.
        if (!decided) { reconciledFor = null; setStatus('idle'); }
      });
    });
  }

  function confirmDelete() {
    toggleMenu(false);
    dialog(function (box, d) {
      box.appendChild($('h2', { text: 'Delete your saved data?' }));
      box.appendChild($('p', { text: 'This deletes your account, your email address and the Siftr and Spottr work saved to it. It can’t be undone. Work in this browser is cleared too.' }));
      var msg = $('p', { class: 'pa-msg', role: 'alert' });
      var go = $('button', { type: 'button', class: 'pa-full danger', text: 'Delete my account and data' });
      go.addEventListener('click', function () {
        go.disabled = true;
        clearTimeout(timer); timer = null; queued = null;
        client.rpc('delete_my_account').then(function (res) {
          if (res.error) throw res.error;
          return client.auth.signOut({ scope: 'local' });
        }).then(function () {
          clearState();
          track('account_deleted');
          try { localStorage.removeItem('prioritised_sync_siftr'); localStorage.removeItem('prioritised_sync_spottr'); } catch (e) { }
          if (opts.onSignedOut) opts.onSignedOut();
          d.close();
          if (opts.toast) opts.toast('Account and saved data deleted');
        }).catch(function (e) { go.disabled = false; msg.textContent = e.message || 'Something went wrong. Try again.'; });
      });
      box.appendChild(go);
      box.appendChild($('button', { type: 'button', class: 'pa-full', text: 'Cancel', on: { click: function () { d.close(); } } }));
      box.appendChild(msg);
    });
  }

  function signOut() {
    toggleMenu(false);
    flush().then(function () { return client.auth.signOut({ scope: 'local' }); }).then(function () {
      clearState();
      track('signed_out');
      if (opts.onSignedOut) opts.onSignedOut();
      if (opts.toast) opts.toast('Signed out. Your work is still saved to your account.');
    });
  }

  // ---------- public ----------
  window.PrioritisedAccount = {
    /**
     * options.tool: 'siftr' | 'spottr'
     * options.toolName: shown in messages, e.g. 'Siftr'
     * options.getLocal(): the work to sync, or null when there is nothing of the visitor's own (e.g. an example)
     * options.applyRemote(data): replace this device's work with the saved version
     * options.onSignedOut(): clear the visitor's work from this device
     * options.onAuthChange(signedIn): optional, called when someone signs in or out
     * options.buttonClass, options.accent, options.pale, options.toast(msg): optional
     */
    mount: function (el, options) {
      opts = Object.assign({ accent: '#1F4FBF', pale: '#EFF6FD', buttonClass: 'btn', toolName: 'your' }, options);
      injectCss();
      var wrap = $('div', { class: 'pa-wrap' });
      wrap.style.setProperty('--pa-accent', opts.accent);
      wrap.style.setProperty('--pa-pale', opts.pale);
      els.btn = $('button', { type: 'button', class: opts.buttonClass + ' pa-btn' });
      els.who = $('div', { class: 'pa-who' });
      els.menu = $('div', { class: 'pa-menu', hidden: 'hidden' }, [
        els.who,
        $('button', { type: 'button', class: 'pa-item', text: 'Sign out', on: { click: signOut } }),
        $('button', { type: 'button', class: 'pa-item danger', text: 'Delete my saved data', on: { click: confirmDelete } })
      ]);
      els.btn.addEventListener('click', function () {
        if (!user) { track('sign_in_opened'); openSignIn(); } else { toggleMenu(); renderButton(); }
      });
      // The button's contents are redrawn on click, so test the event path rather than the (now detached) target.
      document.addEventListener('click', function (e) { if (!els.menu.hidden && e.composedPath().indexOf(wrap) === -1) toggleMenu(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !els.menu.hidden) { toggleMenu(false); els.btn.focus(); } });
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
      wrap.appendChild(els.btn);
      wrap.appendChild(els.menu);
      el.appendChild(wrap);
      renderButton();
      var err = urlError();
      if (err) openSignIn(err);
      else if (hasToken()) { arrivedWithToken = true; ready().catch(function () { }); }
    },
    /** Call after every local save with the same value getLocal() would return. */
    saved: function (data) {
      if (!user || !client || reconciledFor !== user.id || !data) return;
      queued = data;
      clearTimeout(timer);
      timer = setTimeout(function () { timer = null; var d = queued; queued = null; upload(d); }, 1500);
    },
    isSignedIn: function () { return !!user; },
    /** The signed-in person's id, or null. */
    userId: function () { return user ? user.id : null; },
    /** A fresh sign-in token for calling Prioritised's own server functions, or null when signed out. */
    accessToken: function () {
      if (!user) return Promise.resolve(null);
      return ready().then(function (c) { return c.auth.getSession(); })
        .then(function (r) { return r.data && r.data.session ? r.data.session.access_token : null; });
    },
    /** Opens the sign-in dialog, e.g. from a feature that needs an account. */
    signIn: function (via) { track('sign_in_opened', via ? { via: via } : null); openSignIn(); }
  };
})();
