/*
 * Prioritised.io feedback form, shared by Siftr, Spottr and the About page.
 * Sends a short note to James through the Supabase "feedback" function (supabase/functions/feedback).
 * Only what the visitor types here is sent, plus which tool and page it came from. Never their work.
 *
 * Static pages: <div data-feedback="siftr"></div> mounts itself.
 * Apps: window.PrioritisedFeedback.mount(element, { source: 'spottr' }).
 */
(function () {
  'use strict';

  var ENDPOINT = 'https://fkbkztfuixncadzmospz.supabase.co/functions/v1/clever-worker';
  var KEY = 'sb_publishable_WT_X9lelgViZwBUOEs1tcA_fGmmLMwb'; // public key, the same one the site uses
  var TOOLS = {
    siftr: { name: 'Siftr', accent: '#1F4FBF', tint: '#EFF6FD' },
    spottr: { name: 'Spottr', accent: '#613DC1', tint: '#F4F1FB' },
    about: { name: null, accent: '#1F4FBF', tint: '#EFF6FD' }
  };
  var RATINGS = [['very', 'Very useful'], ['somewhat', 'Somewhat'], ['not_yet', 'Not yet']];
  var CSS = [
    '.pf{border-top:1px solid #000;margin-top:64px;padding:40px 0 56px;color:#000;text-align:left}',
    '.pf-in{max-width:620px;border-left:4px solid var(--pf-accent);padding-left:24px}',
    '.pf h2{font-size:1.5rem;line-height:1.2;letter-spacing:-.01em;margin:0 0 8px;font-weight:700;text-transform:none;display:block}',
    '.pf p{margin:0 0 20px;font-size:.95rem;line-height:1.5}',
    '.pf-rate{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 20px;padding:0;border:0;min-width:0}',
    '.pf-rate legend{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '.pf-rate button{font:inherit;font-weight:700;font-size:.9rem;line-height:1.2;padding:10px 14px;border:1px solid #d6d6d6;border-radius:8px;background:#fff;color:#000;text-transform:none;letter-spacing:0;cursor:pointer;transition:transform .12s ease}',
    '.pf-rate button:hover{border-color:#000}',
    '.pf-rate button[aria-pressed=true]{border-color:var(--pf-accent);background:var(--pf-tint);color:var(--pf-accent)}',
    '.pf label{display:block;font-weight:700;font-size:.9rem;margin:0 0 6px;text-transform:none;letter-spacing:0}',
    '.pf label span{font-weight:400;color:#555}',
    '.pf textarea,.pf input{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:1rem;line-height:1.5;border:1px solid #bbb;border-radius:8px;padding:10px 12px;margin:0 0 20px;background:#fff;color:#000}',
    '.pf textarea{min-height:96px;resize:vertical}',
    '.pf textarea:focus,.pf input:focus,.pf button:focus-visible{outline:2px solid var(--pf-accent);outline-offset:2px}',
    '.pf-send{font:inherit;font-weight:700;font-size:.95rem;line-height:1.2;background:#000;color:#fff;border:1px solid #000;border-radius:8px;padding:14px 22px;text-transform:none;letter-spacing:0;cursor:pointer;transition:transform .12s ease,background-color .12s ease}',
    '.pf-send:hover{background:#333}',
    '.pf-send:active,.pf-rate button:active{transform:translateY(1px) scale(.98)}',
    '.pf-send[disabled]{background:#555;border-color:#555;cursor:progress}',
    '.pf-err{color:#D00000;font-size:.9rem;margin:-4px 0 16px}',
    '.pf .pf-note{color:#555;font-size:.8rem;margin:16px 0 0}',
    '.pf .pf-note a{color:#555}',
    '.pf-hp{position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden}',
    '@media(prefers-reduced-motion:reduce){.pf-send,.pf-rate button{transition:none}.pf-send:active,.pf-rate button:active{transform:none}}'
  ].join('\n');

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

  function addStyles() {
    if (document.getElementById('pf-styles')) return;
    document.head.appendChild($('style', { id: 'pf-styles', text: CSS }));
  }

  // Counts only: never the note or the email.
  function track(props) {
    if (window.prioritisedTrack) window.prioritisedTrack('feedback_sent', props);
  }

  var n = 0;
  function mount(el, options) {
    if (!el || el.getAttribute('data-pf-mounted')) return;
    el.setAttribute('data-pf-mounted', '1');
    addStyles();
    var source = (options && options.source) || el.getAttribute('data-feedback') || 'about';
    var tool = TOOLS[source] || TOOLS.about;
    var id = 'pf' + (++n);
    var rating = '';

    var box = $('div', { 'class': 'pf', role: 'region', 'aria-labelledby': id + 'h' });
    box.style.setProperty('--pf-accent', tool.accent);
    box.style.setProperty('--pf-tint', tool.tint);
    var inner = $('div', { 'class': 'pf-in' });
    box.appendChild(inner);

    var err = $('p', { 'class': 'pf-err', role: 'alert', hidden: '' });
    var note = $('textarea', { id: id + 'q', name: 'message', maxlength: '4000' });
    var email = $('input', { id: id + 'e', name: 'email', type: 'email', autocomplete: 'email', maxlength: '254', placeholder: 'you@example.com' });
    var hp = $('input', { name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off' });
    var send = $('button', { type: 'submit', 'class': 'pf-send' });
    var form = $('form', { novalidate: '' });

    function showError(msg) { err.textContent = msg; err.hidden = !msg; }

    var rateBox = null;
    if (tool.name) {
      inner.appendChild($('h2', { id: id + 'h', text: 'How useful was ' + tool.name + '?' }));
      inner.appendChild($('p', { text: tool.name + ' is new, and your answer shapes what changes next.' }));
      rateBox = $('fieldset', { 'class': 'pf-rate' }, [$('legend', { text: 'How useful was ' + tool.name + '?' })]);
      RATINGS.forEach(function (r) {
        rateBox.appendChild($('button', { type: 'button', 'aria-pressed': 'false', 'data-r': r[0], text: r[1], on: { click: function () {
          rating = rating === r[0] ? '' : r[0];
          rateBox.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-r') === rating)); });
          showError('');
        } } }));
      });
      note.setAttribute('placeholder', 'A missing feature, something confusing, or what you used it for');
      send.textContent = 'Send feedback';
      form.appendChild(rateBox);
      form.appendChild($('label', { 'for': id + 'q' }, ['What would make ' + tool.name + ' more useful? ', $('span', { text: '(optional)' })]));
      form.appendChild(note);
      form.appendChild($('label', { 'for': id + 'e' }, ['Email ', $('span', { text: '(optional, if you’d like a reply)' })]));
    } else {
      inner.appendChild($('h2', { id: id + 'h', text: 'Get in touch' }));
      inner.appendChild($('p', { text: 'Ideas, bugs, or a priority call you’d like a second opinion on. Your note goes straight to James.' }));
      note.setAttribute('placeholder', 'A line or two is plenty');
      send.textContent = 'Send';
      form.appendChild($('label', { 'for': id + 'q', text: 'What’s on your mind?' }));
      form.appendChild(note);
      form.appendChild($('label', { 'for': id + 'e' }, ['Email ', $('span', { text: '(optional, so James can reply)' })]));
    }
    form.appendChild(email);
    form.appendChild($('div', { 'class': 'pf-hp', 'aria-hidden': 'true' }, [$('label', {}, ['Leave this empty ', hp])]));
    form.appendChild(err);
    form.appendChild(send);
    form.appendChild($('p', { 'class': 'pf-note' }, tool.name
      ? ['Goes straight to James, who built ' + tool.name + '. Your note is sent, never your work. ', $('a', { href: '/privacy/', text: 'Privacy' })]
      : ['Only your note and email are sent. ', $('a', { href: '/privacy/', text: 'Privacy' })]));
    inner.appendChild(form);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = note.value.trim();
      var mail = email.value.trim();
      if (!rating && !msg) { showError(tool.name ? 'Pick an answer or write a note first.' : 'Write a note first.'); (rateBox ? rateBox.querySelector('button') : note).focus(); return; }
      if (mail && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(mail)) { showError('That email address doesn’t look right. Check it, or leave it empty.'); email.focus(); return; }
      showError('');
      send.disabled = true;
      var label = send.textContent;
      send.textContent = 'Sending…';
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: KEY },
        body: JSON.stringify({ source: source, rating: rating, message: msg, email: mail, page: location.pathname, website: hp.value })
      }).then(function (res) {
        if (res.ok) {
          track({ source: source, rating: rating || 'none', has_note: !!msg, has_email: !!mail });
          inner.innerHTML = '';
          var h = $('h2', { id: id + 'h', text: 'Thanks for the note', tabindex: '-1' });
          inner.appendChild(h);
          inner.appendChild($('p', { text: (tool.name ? 'James, who built ' + tool.name + ', reads' : 'James reads') + ' every one.' + (mail ? ' Expect a reply within a few days.' : '') }));
          h.focus({ preventScroll: true });
          return;
        }
        throw res.status;
      }).catch(function (status) {
        send.disabled = false;
        send.textContent = label;
        showError(status === 429 ? 'Lots of notes from here just now. Try again in an hour.' : 'That didn’t send. Check your connection and try again.');
      });
    });

    el.appendChild(box);
  }

  window.PrioritisedFeedback = { mount: mount };
  function auto() { document.querySelectorAll('[data-feedback]').forEach(function (el) { mount(el); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
