/*
 * Prioritised.io analytics: PostHog in cookieless mode.
 *
 * - No cookies, localStorage or sessionStorage. PostHog counts visitors with a hash made on its servers
 *   (EU region) that changes daily, so no consent banner is needed.
 * - Never identifies anyone, even when signed in.
 * - Only page views and a few named actions. No autocapture, no session replay, no surveys.
 * - Event properties are counts, choices and tool names. Never anything a visitor typed or uploaded.
 * - Query strings (except utm_ and ref) and #fragments are stripped from every URL before sending,
 *   so sign-in tokens in the address bar never leave the browser.
 *
 * Use: window.prioritisedTrack('event_name', { count: 3 }). Safe to call if PostHog is blocked.
 *
 * Opt-out for the site owner's own devices: open any page with ?internal=1 and this browser stops
 * sending analytics (PostHog isn't even loaded). ?internal=0 turns it back on. The switch is a single
 * localStorage entry, 'prioritised_internal', that only exists on browsers that asked for it.
 */
(function () {
  'use strict';

  var KEY = 'phc_mw3qekB2L7b3v4giYfxyhng8Vto6xjTA2gzkGu7gA5ma'; // public project key, meant for browsers

  // Only count the real site. Local previews and forks send nothing.
  if (!/(^|\.)prioritised\.io$/.test(location.hostname)) { window.prioritisedTrack = function () { }; return; }

  // Owner opt-out: ?internal=1 switches this browser off, ?internal=0 switches it back on.
  var INTERNAL = 'prioritised_internal';
  var internal = false;
  try {
    var flag = new URLSearchParams(location.search).get('internal');
    if (flag === '1') localStorage.setItem(INTERNAL, '1');
    else if (flag === '0') localStorage.removeItem(INTERNAL);
    internal = localStorage.getItem(INTERNAL) === '1';
  } catch (e) { /* storage blocked: carry on counting */ }
  if (internal) {
    window.prioritisedTrack = function () { };
    if (window.console) console.info('Prioritised analytics is off in this browser. Visit with ?internal=0 to turn it back on.');
    return;
  }

  var SECTION = /^\/siftr/.test(location.pathname) ? 'siftr' : /^\/spottr/.test(location.pathname) ? 'spottr' : 'site';
  var KEEP = /^(utm_[a-z]+|ref|example)$/;
  function clean(url) {
    try {
      var u = new URL(url);
      var q = new URLSearchParams();
      u.searchParams.forEach(function (v, k) { if (KEEP.test(k)) q.append(k, v); });
      u.search = q.toString();
      u.hash = '';
      return u.toString();
    } catch (e) { return url; }
  }
  function scrub(obj) {
    if (!obj) return;
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (typeof v !== 'string') return;
      if (/^https?:\/\//.test(v)) obj[k] = clean(v);
      else if (/[?#]/.test(v) && /^\//.test(v)) obj[k] = v.split(/[?#]/)[0];
    });
  }

  // PostHog's standard loader snippet (loads array.js from PostHog's EU asset host).
  /* eslint-disable */
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset get_distinct_id get_session_id get_property getFeatureFlag isFeatureEnabled onFeatureFlags".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  /* eslint-enable */

  window.posthog.init(KEY, {
    api_host: 'https://eu.i.posthog.com',
    cookieless_mode: 'always',
    persistence: 'memory',
    person_profiles: 'never',
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: true,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    capture_performance: false,
    mask_personal_data_properties: true,
    before_send: function (ev) {
      if (!ev) return ev;
      ev.properties = ev.properties || {};
      ev.properties.section = SECTION;
      scrub(ev.properties);
      scrub(ev.$set);
      scrub(ev.$set_once);
      return ev;
    }
  });
  // Calls made before PostHog has loaded are queued by the snippet and sent once it has.
  window.prioritisedTrack = function (event, props) { window.posthog.capture(event, props || {}); };
})();
