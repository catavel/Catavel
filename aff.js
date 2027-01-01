/* Catavel - affiliate labels (28 Dec 2026, traffic source added 2 Jan 2027)
   Adds the page name to partner links when someone taps them, so each partner report shows which page earned.
   Klook: aff_pid. Optimise: UID. Travelpayouts: marker=ID.label. Agoda has no label field.
   Visitors who came from Threads get "threads-" in front, on every page they open in that visit: threads-blog-...
   To add a source, put its utm_source in SOURCES. */
(function () {
  var page = location.pathname.replace(/index\.html$/, '').replace(/^\/|\/$/g, '').replace(/^destinations\//, 'dest-')
    .replace(/\//g, '-').replace(/[^a-z0-9-]/gi, '').slice(0, 50) || 'home';
  var SOURCES = ['threads'], from = '';
  try {
    var q = /[?&]utm_source=([^&#]*)/i.exec(location.search);
    if (q) from = q[1].toLowerCase();
    else if (/^https?:\/\/([a-z]+\.)?threads\.(com|net)\//i.test(document.referrer)) from = 'threads';
    if (from) sessionStorage.setItem('cv_from', from); else from = sessionStorage.getItem('cv_from') || '';
  } catch (e) {}
  if (SOURCES.indexOf(from) >= 0) page = (from + '-' + page).slice(0, 50);
  function label(u, kind) {
    var name = kind ? page.slice(0, 44) + '-' + kind : page;
    if (/^https:\/\/(affiliate|www)\.klook\.com\//.test(u) && /[?&]aid=115333(&|$)/.test(u) && !/[?&]aff_pid=/.test(u)) return u.replace('aid=115333', 'aid=115333&aff_pid=' + name);
    if (/^https:\/\/clk\.omgt\d\.com\//.test(u) && /[?&]AID=2361654(&|$)/.test(u) && !/[?&]UID=/.test(u)) return u.replace('AID=2361654', 'AID=2361654&UID=' + name);
    if (/^https:\/\/tp\.media\/r\?/.test(u)) return u.replace(/([?&]marker=709139)(?=&|$)/, '$1.' + name.replace(/-/g, '_'));
    return u;
  }
  function tap(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var u = a.href, v = label(u);
    if (v !== u) a.href = v;
  }
  ['pointerdown', 'click', 'auxclick', 'contextmenu'].forEach(function (t) { document.addEventListener(t, tap, true); });
  window.catavelAff = label;
})();
