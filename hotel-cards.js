/* Catavel hotel cards (28 Dec 2026). Fills every <section class="cvh"> with Agoda deals for its cities.
   Data: /data/hotel-deals.json, rebuilt daily by importAgodaHotelDeals().
   Readers in Malaysia see ringgit, converted from SGD with the daily rate in /feeds/rates.csv (2 Jan 2027). Everyone else sees SGD.
   No data for a city, old data or no JavaScript: the section keeps its plain Agoda button. */
(function () {
  var MAX_AGE_DAYS = 3;
  var boxes = document.querySelectorAll('section.cvh');
  if (!boxes.length) return;

  var css = '.cvh .cvh-list{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 14px;padding:0;list-style:none}' +
    '.cvh .cvh-list li{margin:0;padding:0;display:flex}.cvh .cvh-list li::before,.cvh .cvh-list li::marker{content:none}' +
    '.cvh a.cvh-card{flex:1;min-width:0;display:flex;flex-direction:column;background:#fff;border:1.5px solid #E5E5E2;border-radius:6px;overflow:hidden;color:#111;text-decoration:none;font-weight:400}' +
    '.cvh a.cvh-card:hover,.cvh a.cvh-card:focus-visible{border-color:#00796B;color:#111;text-decoration:none}' +
    '.cvh .cvh-img{display:block;width:100%;height:150px;object-fit:cover;margin:0;border-radius:0;background:#E6F4F2}' +
    '.cvh .cvh-b{display:flex;flex-direction:column;gap:3px;padding:12px 14px;min-width:0;flex:1;font-size:13px;line-height:1.45;color:#444}' +
    '.cvh .cvh-n{font-size:15px;font-weight:700;line-height:1.35;color:#111}' +
    '.cvh .cvh-s b{color:#00695C}.cvh .cvh-p{margin-top:auto;padding-top:6px}.cvh .cvh-p b{font-size:18px;color:#111}' +
    '.cvh .cvh-p s{color:#6b6b6b;margin-right:6px}.cvh .cvh-o{display:inline-block;background:#FFF0E8;color:#A33C12;font-weight:700;border-radius:4px;padding:1px 6px;margin-left:6px}' +
    '.cvh .cvh-go{color:#00695C;font-weight:700}' +
    '@media(max-width:600px){.cvh .cvh-list{grid-template-columns:1fr;gap:10px}.cvh a.cvh-card{flex-direction:row}.cvh .cvh-img{width:104px;height:auto;min-height:132px;flex:none}.cvh .cvh-b{padding:10px 12px}}';
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function day(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? (+m[3]) + ' ' + MON[m[2] - 1] + ' ' + m[1] : ''; }
  function money(n) { return Math.round(n).toLocaleString('en-SG'); }
  var RM = 0;
  function wantsRM() {
    try { var m = localStorage.getItem('catavel_mkt'); if (m) return m === 'MYR'; } catch (e) {}
    try { return /^Asia\/(Kuala_Lumpur|Kuching)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return false; }
  }
  function rate(t) {
    function v(c) { var m = new RegExp('^' + c + ',.*,(\\d+),\\d{8}\\s*$', 'm').exec(t); return m ? +m[1] : 0; }
    var x = v('MYR') / v('SGD'); return x > 2.5 && x < 4.2 ? x : 0;
  }

  /* One hotel per city in turn, so a page about three cities shows all three. */
  function pick(all, cities, n) {
    var any = cities[0] === '*', groups = {}, order = [];
    all.forEach(function (d) {
      if (!any && cities.indexOf(d.city) < 0) return;
      if (!groups[d.city]) { groups[d.city] = []; order.push(d.city); }
      groups[d.city].push(d);
    });
    var first = any ? ['Singapore', 'Bangkok', 'Tokyo', 'Hong Kong', 'Bali', 'Seoul'] : cities;
    order = first.filter(function (c) { return groups[c]; }).concat(any ? order.filter(function (c) { return first.indexOf(c) < 0; }) : []);
    order.forEach(function (c) { groups[c].sort(function (a, b) { return (b.review_score >= 8) - (a.review_score >= 8) || b.discount_percent - a.discount_percent; }); });
    var out = [];
    for (var r = 0; out.length < n; r++) {
      var added = false;
      for (var i = 0; i < order.length && out.length < n; i++) if (groups[order[i]][r]) { out.push(groups[order[i]][r]); added = true; }
      if (!added) break;
    }
    return out;
  }

  function card(d, showCity) {
    var rm = RM && d.currency === 'SGD', cur = rm ? 'RM' : esc(d.currency), x = rm ? RM : 1, url = rm ? d.url.replace('currency=SGD', 'currency=MYR') : d.url;
    var img = /^https:\/\/[a-z0-9-]+\.(agoda\.net|bstatic\.com)\//i.test(d.image || '')
      ? '<img class="cvh-img" src="' + esc(d.image.replace('s=800x600', 's=400x300')) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : '';
    return '<li><a class="cvh-card" href="' + esc(url) + '" target="_blank" rel="nofollow sponsored">' + img +
      '<span class="cvh-b"><span class="cvh-n">' + esc(d.name) + '</span>' +
      '<span class="cvh-s">' + (showCity ? esc(d.city) + ' &middot; ' : '') + (d.stars ? d.stars + '-star &middot; ' : '') +
      '<b>' + Number(d.review_score).toFixed(1) + '</b> from ' + money(d.review_count) + ' reviews</span>' +
      '<span>1 night from ' + day(d.stay_start) + '</span>' +
      '<span class="cvh-p"><s>' + cur + ' ' + money(d.original_price * x) + '</s><b>' + cur + ' ' + money(d.deal_price * x) + '</b><span class="cvh-o">-' + d.discount_percent + '%</span></span>' +
      '<span class="cvh-go">See it on Agoda</span></span></a></li>';
  }

  var fx = wantsRM() ? fetch('/feeds/rates.csv', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(rate).catch(function () { return 0; }) : Promise.resolve(0);
  Promise.all([fetch('/data/hotel-deals.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; }), fx]).then(function (got) {
    var all = got[0]; RM = got[1];
    var now = Date.now(), today = new Date(now).toISOString().slice(0, 10);
    all = (Array.isArray(all) ? all : []).filter(function (d) {
      return d && d.source === 'Agoda' && /^https:\/\/www\.agoda\.com\//.test(d.url || '') && d.stay_start > today &&
        now - Date.parse(d.last_updated) < MAX_AGE_DAYS * 864e5 && d.review_score >= 7;
    });
    if (!all.length) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    boxes.forEach(function (b) {
      var cities = (b.getAttribute('data-cities') || '').split('|'), L = pick(all, cities, +b.getAttribute('data-n') || 4);
      if (!L.length) return;
      var ul = document.createElement('ul'); ul.className = 'cvh-list';
      ul.innerHTML = L.map(function (d) { return card(d, cities.length > 1 || cities[0] === '*'); }).join('');
      var note = document.createElement('p');
      note.textContent = 'Prices for 2 adults, checked on ' + day(L[0].last_updated) + '. They change often, and Agoda may add taxes or apply coupons, so check the final price there. The discount is Agoda\'s own, against the original price it shows.' + (RM ? ' Ringgit prices are converted from Singapore dollars at today\'s rate.' : '');
      b.insertBefore(ul, b.querySelector('.cvh-all')); b.insertBefore(note, ul);
    });
  }).catch(function () {});

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('section.cvh a[rel~="sponsored"]');
    if (a && typeof window.gtag === 'function') window.gtag('event', 'agoda_hotel_click', { page_path: location.pathname, link_type: a.classList.contains('cvh-card') ? 'card' : 'city' });
  });
})();
