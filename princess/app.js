// Princess × Tarabeeza — clickable prototype of four connected screens:
//   #guest    the guest's phone at a table (?t=12)
//   #captain  the captain order of one section (?area=B), with notifications
//   #cashier  registers orders, sends them to preparation, closes checks and the day
//   #bar      the bar / kitchen display (?st=bar or ?st=kitchen)
//   #all      all four side by side, for presenting
// Screens share one state through localStorage and BroadcastChannel, so they stay in sync across tabs
// of the same browser. A real version would use a server instead.
(function () {
  "use strict";
  var P = window.PRINCESS;
  var IDX = {}, CAT = {}, SECT = {}, SECTION = {};
  P.items.forEach(function (i) { IDX[i.id] = i; });
  P.cats.forEach(function (c) { CAT[c.id] = c; });
  P.sections.forEach(function (s) { SECTION[s.id] = s; s.tables.forEach(function (t) { SECT[t] = s; }); });

  var KEY = "princess-demo-v3";
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); }
  function money(n) { return Math.round(n).toLocaleString("en-US"); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ago(t) { var m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "دلوقتي" : "من " + ar(m) + " د"; }
  function clock(t) { var d = new Date(t), h = d.getHours(), m = d.getMinutes(); return ar((h % 12 || 12) + ":" + (m < 10 ? "0" : "") + m) + (h < 12 ? " ص" : " م"); }
  function crownPaths(fill) {
    return '<path d="M20 72 H80 L86 34 L66 50 L50 24 L34 50 L14 34 Z" fill="' + fill + '"/><circle cx="14" cy="30" r="5.5" fill="' + fill + '"/><circle cx="50" cy="19" r="5.5" fill="' + fill + '"/><circle cx="86" cy="30" r="5.5" fill="' + fill + '"/>';
  }
  function crown(fill) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + crownPaths(fill || "#fff") + '</svg>'; }

  // ---------- money ----------
  function linePrice(l) { var it = IDX[l.id], p = typeof it.price === "object" ? it.price[l.size || "M"] : it.price; return p * l.qty; }
  function sumLines(lines) { return lines.reduce(function (s, l) { return s + linePrice(l); }, 0); }
  function totals(sub) { var service = sub * P.serviceRate, vat = (sub + service) * P.vatRate; return { sub: sub, service: service, vat: vat, total: sub + service + vat }; }
  function stationOf(l) { return CAT[IDX[l.id].cat].station; }
  function stationsOf(o) { var s = {}; o.items.forEach(function (l) { s[stationOf(l)] = 1; }); return Object.keys(s); }
  function lineName(l) { var it = IDX[l.id]; return it.ar + (l.size ? " (" + (l.size === "F" ? "عائلي" : "وسط") + ")" : ""); }
  function lineNote(l) { return [l.sides && l.sides.length ? "مع " + l.sides.join(" و") : "", l.note].filter(Boolean).join(" · "); }

  // ---------- state ----------
  function L(id, qty, note, x) { x = x || {}; return { id: id, qty: qty || 1, note: note || "", size: x.size || null, sides: x.sides || null }; }
  function seed() {
    var now = Date.now(), m = 60000;
    var S = { rev: 1, nextNo: 1046, orders: [], reqs: [], closed: [], dayStart: now - 9 * 60 * m, dayNo: 1, printed: {} };
    function mk(no, table, items, status, minsAgo, stations) {
      var o = { id: "o" + no, no: no, table: table, area: SECT[table].id, items: items, note: "", status: status, at: now - minsAgo * m, src: "guest", stations: {} };
      stationsOf(o).forEach(function (st) { o.stations[st] = status === "ready" || status === "served" ? "ready" : status === "registered" ? "new" : null; });
      if (stations) o.stations = stations;
      if (status === "registered" || status === "ready" || status === "served") o.regAt = o.at + 3 * m;
      return o;
    }
    S.orders.push(
      mk(1041, 3, [L("c1", 2, "", { sides: ["أرز", "خضار سوتيه"] }), L("i2", 1, "من غير مكسرات")], "registered", 14, { kitchen: "doing", bar: "new" }),
      mk(1042, 10, [L("p1", 1, "", { size: "F" }), L("i6", 2)], "ready", 22),
      mk(1043, 18, [L("b2", 2), L("b7", 1)], "served", 48),
      mk(1044, 14, [L("k4", 1), L("i4", 1, "الصوص على جنب")], "captain_ok", 3),
      mk(1045, 11, [L("p4", 1, "", { size: "M" }), L("i3", 2)], "new", 1)
    );
    S.orders[4].note = "عيد ميلاد، هاتوا الحلو بعد الأكل";
    S.orders[3].confAt = now - 2 * m;
    S.reqs.push({ id: "r1", table: 18, type: "bill", at: now - 2 * m });
    var methods = ["كاش", "فيزا", "إنستاباي"], t = now - 8 * 60 * m;
    var picks = [["b2", 2], ["c1", 1], ["p4", 1, "F"], ["k4", 1], ["i3", 2], ["b1", 1], ["c5", 1], ["k1", 2], ["p1", 1, "M"], ["i4", 1]];
    S.nextCheck = 2041;
    for (var i = 0; i < 19; i++) {
      var lines = [0, 1, 2].slice(0, 2 + (i % 2)).map(function (k) { var p = picks[(i * 3 + k) % picks.length]; return L(p[0], p[1], "", { size: p[2] }); });
      var table = (i * 7) % 24 + 1, c = totals(sumLines(lines));
      S.closed.push({ no: S.nextCheck++, table: table, captain: SECT[table].captain, lines: lines, sub: c.sub, service: c.service, vat: c.vat, total: c.total, method: methods[i % 3], at: t });
      t += 22 * m;
    }
    return S;
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.orders) return s; } catch (e) {} return null; }
  var S = load();
  if (!S) { S = seed(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var bc = "BroadcastChannel" in window ? new BroadcastChannel("princess-demo") : null;
  // change the shared state: always start from the newest copy, save it, tell the other screens
  function act(fn, evt) {
    S = load() || S;
    fn(S);
    S.rev++;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    if (bc) bc.postMessage({ evt: evt || null });
    render();
  }
  // system notifications: through the service worker when there is one (Android Chrome needs it),
  // else the plain Notification API. iPhones only allow them from a page added to the home screen.
  var embedded = window.self !== window.top;
  var SWR = null;
  if (!embedded && "serviceWorker" in navigator && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    navigator.serviceWorker.register("sw.js").then(function (r) { SWR = r; }).catch(function () {});
  }
  function notifState() { return "Notification" in window ? Notification.permission : "unsupported"; }
  function isIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.MSStream; }
  function sysNotify(title, body) {
    if (notifState() !== "granted") return;
    var opt = { body: body || "", icon: "img/icon-192.png", badge: "img/icon-192.png", vibrate: [120, 60, 120], tag: "princess-" + Date.now(), lang: "ar", dir: "rtl" };
    var plain = function () { try { new Notification(title, opt); } catch (x) {} };
    var reg = SWR ? Promise.resolve(SWR) : ("serviceWorker" in navigator ? navigator.serviceWorker.getRegistration() : Promise.resolve(null));
    reg.then(function (r) { if (r && r.showNotification) r.showNotification(title, opt).catch(plain); else plain(); }).catch(plain);
  }
  function askNotif() {
    beep();   // a tap also unlocks sound on phones
    var done = function (p) {
      if (p === "granted") { sysNotify("الإشعارات اشتغلت ✓", "هيوصلك كل طلب جديد في " + SECTION[CAP.area].name); toast("الإشعارات اشتغلت", "جرّب: ابعت طلب من شاشة الزبون", "🔔"); }
      else if (p === "denied") toast("الإشعارات اتقفلت", "افتحها من إعدادات المتصفح للموقع ده", "🔕");
      render();
    };
    try {
      var r = Notification.requestPermission(done);   // old Safari uses the callback
      if (r && r.then) r.then(done);
    } catch (x) { done(notifState()); }
  }
  if (bc) bc.onmessage = function (e) { S = load() || S; render(); if (e.data && e.data.evt) maybeNotify(e.data.evt); };
  window.addEventListener("storage", function (e) { if (e.key === KEY) { S = load() || S; render(); } });

  // ---------- routing ----------
  var qs = new URLSearchParams(location.search);
  var VIEW = (location.hash || "#all").slice(1);
  var GT = +(qs.get("t") || 12);
  var CAP = { area: qs.get("area") || "B", tab: "new" };
  var CASH = { sel: null, method: "كاش", z: false };
  var BAR = { st: qs.get("st") || "bar" };
  var G = { cat: P.cats[0].id, sheet: null, cart: [], draft: null, note: "" };
  // a screen can open in a given state from its link (used for the presentation's screenshots):
  // ?cat=pizza, ?sheet=item&item=c3, ?sheet=track (guest) · ?tab=ready (captain) · ?sel=3 (cashier)
  if (qs.get("cat") && CAT[qs.get("cat")]) G.cat = qs.get("cat");
  if (qs.get("tab")) CAP.tab = qs.get("tab");
  if (qs.get("sel")) CASH.sel = +qs.get("sel");
  if (qs.get("sheet") === "track") G.sheet = "track";
  if (qs.get("sheet") === "item" && IDX[qs.get("item")]) {
    var pi = IDX[qs.get("item")], pc = CAT[pi.cat];
    G.cat = pi.cat; G.sheet = "item";
    G.draft = { id: pi.id, qty: 1, size: pc.sizes ? "M" : null, sides: pc.sides ? pc.sides.slice(0, 2) : [], opt: null, note: qs.get("note") || "" };
  }
  window.addEventListener("hashchange", function () { VIEW = (location.hash || "#all").slice(1); render(); });
  var app = document.getElementById("app");

  // ---------- notifications ----------
  var MSG = {
    "new": function (e) { return ["طلب جديد · ترابيزة " + ar(e.table), "الزبون بعت طلب، أكّده وابعته للكاشير", "🛎"]; },
    "ready": function (e) { return ["جاهز للتقديم · ترابيزة " + ar(e.table), "طلب #" + ar(e.no) + " جاهز في " + (e.st === "kitchen" ? "المطبخ" : "البار"), "✅"]; },
    "call": function (e) { return ["ترابيزة " + ar(e.table) + " بتنادي", "الزبون محتاج الكابتن", "🙋"]; },
    "bill": function (e) { return ["ترابيزة " + ar(e.table) + " عايزة الحساب", "الشيك عند الكاشير", "🧾"]; },
    "confirmed": function (e) { return ["طلب للتسجيل · ترابيزة " + ar(e.table), "الكابتن أكّد طلب #" + ar(e.no), "📝"]; },
    "registered": function (e) { return ["طلب جديد للتحضير · ترابيزة " + ar(e.table), "اتطبع على البرينتر", "🖨"]; },
    "served": function (e) { return ["طلبك اتقدّم", "بالهنا والشفا", "🍽"]; },
    "closed": function (e) { return ["الحساب اتقفل", "شكرًا لزيارتك", "👑"]; },
    "g-confirmed": function (e) { return ["الكابتن أكّد طلبك", "طلبك اتبعت للتسجيل", "👍"]; },
    "g-registered": function (e) { return ["طلبك بيتحضّر", "", "⏳"]; },
    "g-ready": function (e) { return ["طلبك جاهز", "الكابتن جايبهولك دلوقتي", "✅"]; }
  };
  function relevant(e) {
    if (embedded && VIEW === "all") return null;
    switch (VIEW) {
      case "captain": return e.area === CAP.area && ["new", "ready", "call", "bill"].indexOf(e.type) >= 0 ? e.type : null;
      case "cashier": return ["confirmed", "bill"].indexOf(e.type) >= 0 ? e.type : null;
      case "bar": return e.type === "registered" && e.stations && e.stations.indexOf(BAR.st) >= 0 ? e.type : null;
      case "guest":
        if (e.table !== GT) return null;
        if (e.type === "confirmed" || e.type === "registered" || e.type === "ready") return "g-" + e.type;
        return e.type === "served" || e.type === "closed" ? e.type : null;
    }
    return null;
  }
  function maybeNotify(e) {
    var k = relevant(e); if (!k || !MSG[k]) return;
    var m = MSG[k](e);
    toast(m[0], m[1], m[2]);
    beep();
    if (navigator.vibrate) try { navigator.vibrate([120, 60, 120]); } catch (x) {}
    if (VIEW === "captain" || document.hidden) sysNotify(m[0], m[1]);
    var b = document.querySelector(".bell"); if (b) { b.classList.remove("ring"); void b.offsetWidth; b.classList.add("ring"); }
    if (VIEW === "guest" && e.type === "closed") { G.sheet = "thanks"; render(); }
    if (VIEW === "bar" && e.type === "registered" && autoPrint("ticket")) { var to = find(e.id); if (to) printDoc(receiptTicket(to, BAR.st), "بون ترابيزة " + to.table); }
  }
  function toast(title, body, icon) {
    var box = document.getElementById("toasts"), el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = '<i>' + (icon || "🔔") + '</i><div><b>' + esc(title) + '</b>' + (body ? '<span>' + esc(body) + '</span>' : "") + '</div>';
    box.appendChild(el);
    setTimeout(function () { el.remove(); }, 4200);
  }
  var actx = null;
  function beep() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      [880, 1175].forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .16;
        o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .28);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .3);
      });
    } catch (x) {}
  }

  // ---------- printing ----------
  // Receipts are laid out for 80 mm thermal printers (72 mm printable). The browser prints them through the
  // printer installed on the device; with Chrome started in kiosk-printing mode there is no print dialog at all.
  var BRANCH = "الكوربة · مصر الجديدة";
  var PRV = null;   // the receipt shown in the preview: { title, html }
  var RECEIPT_CSS = "@page{size:80mm 200mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}" +
    "html{background:#fff}body{width:80mm;padding:4mm 4mm 7mm;font-family:Cairo,Tahoma,Arial,sans-serif;color:#000;font-size:12.5px;line-height:1.5;direction:rtl}" +
    ".c{text-align:center}.logo{width:15mm;height:15mm;display:block;margin:0 auto 1.5mm}" +
    ".brand{font-family:'Open Sans',Arial,sans-serif;font-weight:800;font-size:19px;letter-spacing:1.5px;direction:ltr}" +
    ".sub{font-size:11px}.tiny{font-size:10px;margin-top:2mm}" +
    "hr{border:0;border-top:1px dashed #000;margin:2.5mm 0}.row{display:flex;justify-content:space-between;gap:8px}" +
    ".big{font-size:17px;font-weight:800}.ttl{font-size:16px;font-weight:800;text-align:center;margin-bottom:1.5mm}" +
    "table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:1.2px 0}.q{width:8mm;font-weight:700;direction:ltr;text-align:right}" +
    ".p{text-align:left;white-space:nowrap;direction:ltr}.nt{font-size:10.5px}" +
    ".tot{font-size:15px;font-weight:800;border-top:1px solid #000;margin-top:1.5mm;padding-top:1.5mm}" +
    ".paid{border:2px solid #000;font-weight:800;font-size:15px;text-align:center;margin-top:2.5mm;padding:1mm}" +
    ".st{font-size:24px;font-weight:800;text-align:center;background:#000;color:#fff;padding:1mm 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
    ".inv{text-align:center;font-weight:800;border:1.5px solid #000;margin-top:1.5mm}" +
    ".ti{font-size:17px;font-weight:800;margin:1.8mm 0}.tn{display:inline-block;font-size:13px;font-weight:700;border:1px solid #000;padding:0 3px;margin-top:.8mm}";
  function rcMoney(n) { return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function rcDate(t) { var d = new Date(t), p = function (x) { return (x < 10 ? "0" : "") + x; }; return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + " " + p(d.getHours()) + ":" + p(d.getMinutes()); }
  function rcHead() {
    return '<div class="c"><svg class="logo" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#000"/><g transform="translate(50 52) scale(.62) translate(-50 -50)">' + crownPaths("#fff") + '</g></svg>' +
      '<div class="brand">PRINCESS</div><div class="sub">Cafe &amp; Restaurant · ' + BRANCH + '</div></div>';
  }
  // the guest's check: "bill" is printed before paying, "paid" is the final invoice
  function receiptCheck(r, paid) {
    var rows = r.lines.map(function (l) {
      var n = lineNote(l);
      return '<tr><td class="q">' + l.qty + '×</td><td>' + esc(lineName(l)) + (n ? '<div class="nt">' + esc(n) + '</div>' : "") + '</td><td class="p">' + rcMoney(linePrice(l)) + '</td></tr>';
    }).join("");
    return rcHead() + '<hr><div class="ttl">' + (paid ? "فاتورة" : "شيك الحساب") + '</div>' + (paid ? "" : '<div class="c sub">للمراجعة قبل الدفع</div>') +
      (paid ? '<div class="row"><span>رقم الفاتورة</span><b>#' + r.no + '</b></div>' : "") +
      '<div class="row"><span>الترابيزة</span><b>' + r.table + ' · ' + SECT[r.table].name + '</b></div>' +
      '<div class="row"><span>الكابتن</span><span>' + r.captain + '</span></div><div class="row"><span>التاريخ</span><span>' + rcDate(r.at) + '</span></div>' +
      '<hr><table>' + rows + '</table><hr>' +
      '<div class="row"><span>الأصناف</span><span class="p">' + rcMoney(r.sub) + '</span></div>' +
      '<div class="row"><span>خدمة ١٢٪</span><span class="p">' + rcMoney(r.service) + '</span></div>' +
      '<div class="row"><span>ضريبة القيمة المضافة ١٤٪</span><span class="p">' + rcMoney(r.vat) + '</span></div>' +
      '<div class="row tot"><span>الإجمالي</span><span class="p">' + rcMoney(r.total) + ' EGP</span></div>' +
      (paid ? '<div class="row" style="margin-top:1.5mm"><span>طريقة الدفع</span><b>' + r.method + '</b></div><div class="paid">مدفوع</div>' : "") +
      '<hr><div class="c">شكرًا لزيارتكم، نتمنى نشوفكم تاني</div><div class="c sub" style="direction:ltr">@princesscafeeg</div>' +
      '<div class="c tiny">رقم التسجيل الضريبي: ..................</div><div class="c tiny">بواسطة ترابيزة</div>';
  }
  // the preparation ticket ("بون") that prints at the bar or the kitchen when the cashier registers an order
  function receiptTicket(o, st, reprint) {
    var items = o.items.filter(function (l) { return stationOf(l) === st; });
    return '<div class="st">' + P.stations[st] + '</div>' + (reprint ? '<div class="inv">إعادة طباعة</div>' : "") +
      '<div class="row big" style="margin-top:2mm"><span>ترابيزة ' + o.table + '</span><span>#' + o.no + '</span></div>' +
      '<div class="row sub"><span>' + SECT[o.table].name + ' · الكابتن ' + SECT[o.table].captain + '</span><span>' + rcDate(o.regAt || o.at).slice(-5) + '</span></div><hr>' +
      items.map(function (l) { var n = lineNote(l); return '<div class="ti">' + l.qty + ' × ' + esc(lineName(l)) + (n ? '<br><span class="tn">ملاحظة: ' + esc(n) + '</span>' : "") + '</div>'; }).join("") +
      (o.note ? '<hr><div class="tn">ملاحظة الطلب: ' + esc(o.note) + '</div>' : "") +
      '<hr><div class="c sub">' + rcDate(o.regAt || o.at) + ' · ' + items.reduce(function (s, l) { return s + l.qty; }, 0) + ' قطعة</div>';
  }
  function receiptZ() {
    var by = {}, sum = { sub: 0, service: 0, vat: 0, total: 0 };
    S.closed.forEach(function (c) { by[c.method] = (by[c.method] || 0) + c.total; sum.sub += c.sub; sum.service += c.service; sum.vat += c.vat; sum.total += c.total; });
    return rcHead() + '<hr><div class="ttl">تقرير قفل اليوم</div><div class="row"><span>من</span><span>' + rcDate(S.dayStart) + '</span></div><div class="row"><span>لحد</span><span>' + rcDate(Date.now()) + '</span></div><hr>' +
      '<div class="row"><span>عدد الفواتير</span><b>' + S.closed.length + '</b></div>' +
      '<div class="row"><span>الأصناف</span><span class="p">' + rcMoney(sum.sub) + '</span></div><div class="row"><span>الخدمة ١٢٪</span><span class="p">' + rcMoney(sum.service) + '</span></div>' +
      '<div class="row"><span>الضريبة ١٤٪</span><span class="p">' + rcMoney(sum.vat) + '</span></div><div class="row tot"><span>الإجمالي</span><span class="p">' + rcMoney(sum.total) + ' EGP</span></div><hr>' +
      Object.keys(by).map(function (k) { return '<div class="row"><span>' + k + '</span><span class="p">' + rcMoney(by[k]) + '</span></div>'; }).join("") +
      '<hr><div class="c sub">توقيع الكاشير ..................</div>';
  }
  function receiptDoc(html, title) {
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Open+Sans:wght@800&display=swap" rel="stylesheet">' +
      '<style id="rc">' + RECEIPT_CSS + '</style>' +
      // the paper is as long as the receipt: measure it once the fonts are in, then set the page height
      '<script>(function(){function fit(){var h=Math.ceil(document.getElementById("r").getBoundingClientRect().height*25.4/96)+13;var s=document.getElementById("rc");s.textContent=s.textContent.replace(/@page\{size:80mm [0-9]+mm/,"@page{size:80mm "+h+"mm");}' +
      'addEventListener("load",fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);})();<\/script>' +
      '</head><body><main id="r">' + html + '</main></body></html>';
  }
  // print without showing anything: a hidden frame holds the receipt and prints once its fonts are in
  function printDoc(html, title) {
    var f = document.getElementById("printframe");
    if (!f) { f = document.createElement("iframe"); f.id = "printframe"; f.setAttribute("aria-hidden", "true"); f.style.cssText = "position:fixed;left:0;bottom:0;width:80mm;height:10px;border:0;opacity:0;pointer-events:none"; document.body.appendChild(f); }
    f.onload = function () {
      var w = f.contentWindow, go = function () { try { w.focus(); w.print(); } catch (x) {} };
      if (w.document.fonts && w.document.fonts.ready) w.document.fonts.ready.then(function () { setTimeout(go, 120); }); else setTimeout(go, 500);
    };
    f.srcdoc = receiptDoc(html, title);
  }
  function autoPrint(kind) { try { return localStorage.getItem("princess-autoprint-" + kind) === "1"; } catch (x) { return false; } }
  function setAutoPrint(kind, on) { try { localStorage.setItem("princess-autoprint-" + kind, on ? "1" : "0"); } catch (x) {} }
  function preview(title, html) { PRV = { title: title, html: html }; render(); }
  function previewHtml() {
    if (!PRV) return "";
    return '<div class="veil prv-veil anim" data-a="prv-close"><div class="prv"><div class="prv-h"><b>' + esc(PRV.title) + '</b><span>ورق ٨٠ مم</span></div>' +
      '<iframe class="prv-paper" title="' + esc(PRV.title) + '" srcdoc="' + receiptDoc(PRV.html, PRV.title).replace(/&/g, "&amp;").replace(/"/g, "&quot;") + '"></iframe>' +
      '<div class="acts"><button class="btn line" data-a="prv-x">قفل</button><button class="btn dark" data-a="prv-print">🖨 اطبع</button></div></div></div>';
  }
  function fitPreview() {
    var f = app.querySelector(".prv-paper"); if (!f) return;
    f.onload = function () { try { var d = f.contentDocument; f.style.height = Math.min(d.documentElement.scrollHeight + 4, window.innerHeight * .7) + "px"; } catch (x) {} };
  }

  // ---------- shared bits ----------
  function active(o) { return o.status !== "closed" && o.status !== "rejected"; }
  function tableOrders(t) { return S.orders.filter(function (o) { return o.table === t && active(o); }); }
  function tableReq(t, type) { return S.reqs.filter(function (r) { return r.table === t && (!type || r.type === type); }); }
  var TAG = { "new": ["new", "مستني الكابتن"], captain_ok: ["ok", "عند الكاشير"], registered: ["reg", "بيتحضّر"], ready: ["ready", "جاهز"], served: ["served", "اتقدّم"], rejected: ["req", "اترفض"] };
  function tag(o) { var t = TAG[o.status] || ["served", o.status]; return '<span class="tag ' + t[0] + '">' + t[1] + '</span>'; }
  function itemsList(items, station) {
    return '<ul class="items">' + items.filter(function (l) { return !station || stationOf(l) === station; }).map(function (l) {
      var n = lineNote(l);
      return '<li><span class="q num">' + ar(l.qty) + '×</span><span>' + esc(lineName(l)) + (n ? '<span class="nt">' + esc(n) + '</span>' : "") + '</span></li>';
    }).join("") + '</ul>';
  }
  function staffTop(role, extra) {
    return '<header class="s-top"><span class="crown">' + crown("#3A3536") + '</span><div><div class="word">PRINCESS</div><div class="role">' + role + '</div></div><span class="sp"></span>' + (extra || "") + '</header>';
  }
  // a way back to the overview, on staff screens only (the guest screen stays exactly like the real one)
  function fab() { return embedded || VIEW === "guest" ? "" : '<a class="demo-fab bottom" href="./#all">كل الشاشات</a>'; }

  // ---------- render ----------
  function render() {
    var sx = window.scrollY;
    var sc = app.querySelector(".scroll-keep");
    var keep = sc ? sc.scrollTop : 0;
    if (VIEW === "printtest") { renderPrintTest(); return; }
    if (VIEW === "guest") renderGuest();
    else if (VIEW === "captain") renderCaptain();
    else if (VIEW === "cashier") renderCashier();
    else if (VIEW === "bar") renderBar();
    else renderAll();
    window.scrollTo(0, sx);
    var sc2 = app.querySelector(".scroll-keep"); if (sc2) sc2.scrollTop = keep;
  }

  // ===== printer test =====
  // one receipt per page, from today's data, to try a printer or check the layout
  function renderPrintTest() {
    var kind = qs.get("doc") || "paid", c = S.closed[S.closed.length - 1];
    var tk = S.orders.filter(function (o) { return o.stations && o.stations.kitchen; })[0];
    var html = kind === "ticket" && tk ? receiptTicket(tk, "kitchen") :
      kind === "z" ? receiptZ() :
      receiptCheck(c, kind !== "bill");
    document.open(); document.write(receiptDoc(html, "Princess · تجربة الطباعة")); document.close();
  }

  // ===== guest =====
  function renderGuest() {
    document.title = "Princess · المنيو";
    var sec = SECT[GT], cat = CAT[G.cat];
    var items = P.items.filter(function (i) { return i.cat === G.cat; });
    var mine = tableOrders(GT);
    var inCart = {}; G.cart.forEach(function (l) { inCart[l.id] = (inCart[l.id] || 0) + l.qty; });
    var h = '<div class="g">' +
      '<header class="g-head"><span class="crown">' + crown() + '</span><div class="word">PRINCESS</div><div class="sub">Cafe &amp; Restaurant</div>' +
      '<div class="chips"><span class="chip dark">ترابيزة ' + ar(GT) + '</span><span class="chip">' + sec.name + '</span><span class="chip gold">الكابتن ' + sec.captain + '</span></div></header>' +
      '<nav class="g-cats">' + P.cats.map(function (c) { return '<button data-a="cat" data-v="' + c.id + '" class="' + (c.id === G.cat ? "on" : "") + '">' + c.ar + '</button>'; }).join("") + '</nav>' +
      '<div class="g-hero"><img src="' + cat.img + '" alt=""></div>' +
      '<div class="g-title"><div class="en">' + cat.en + '</div><div class="cal">' + cat.ar + '</div></div>' +
      (cat.note ? '<p class="g-note">' + cat.note + '</p>' : "") +
      '<div class="g-items">' + items.map(function (it) {
        var pr = typeof it.price === "object" ? '<small>M</small> ' + it.price.M + ' · <small>F</small> ' + it.price.F : it.price;
        return '<div class="it" data-a="item" data-v="' + it.id + '"><div class="names"><div class="ar">' + it.ar + (it.hot ? '<span class="hot">الأكتر طلبًا</span>' : "") + '</div><span class="en">' + it.en + '</span>' + (it.desc ? '<div class="desc">' + it.desc + '</div>' : "") + '</div>' +
          '<div class="side"><span class="price">' + pr + '</span><span class="add">+' + (inCart[it.id] ? '<span class="q">' + ar(inCart[it.id]) + '</span>' : "") + '</span></div></div>';
      }).join("") + '</div>' +
      '<p class="taxline">يُضاف ١٤٪ ضريبة القيمة المضافة + ١٢٪ خدمة</p>' +
      '<p class="taxline" style="color:var(--muted);padding-top:0">بواسطة ترابيزة</p>' +
      '</div>';
    var cartN = G.cart.reduce(function (s, l) { return s + l.qty; }, 0);
    var live = mine.filter(function (o) { return o.status !== "served"; });
    h += '<div class="g-bar">' +
      (live.length ? '<button class="track" data-a="sheet" data-v="track"><span class="dot"></span>' + guestStatusLine(live[live.length - 1]) + '<span style="margin-inline-start:auto">تابع ←</span></button>' : "") +
      (cartN ? '<button class="cart" data-a="sheet" data-v="cart"><span class="n num">' + ar(cartN) + '</span>شوف طلبك<span class="t">' + money(sumLines(G.cart)) + '</span></button>' : "") +
      '<div class="row"><button class="ghost" data-a="g-call"' + (tableReq(GT, "call").length ? " disabled style=opacity:.6" : "") + '>🙋 ' + (tableReq(GT, "call").length ? "الكابتن جاي" : "نادي الكابتن") + '</button>' +
      '<button class="ghost" data-a="' + (mine.length ? "g-bill" : "sheet") + '" data-v="track">🧾 ' + (tableReq(GT, "bill").length ? "الحساب جاي" : "اطلب الحساب") + '</button></div></div>';
    h += guestSheet();
    app.innerHTML = h + fab();
    // leave room under the menu for however tall the bottom bar is
    var gb = app.querySelector(".g-bar"), gp = app.querySelector(".g");
    if (gb && gp) gp.style.paddingBottom = (gb.offsetHeight + 12) + "px";
  }
  function guestStatusLine(o) {
    return { "new": "طلبك وصل للكابتن " + SECT[o.table].captain, captain_ok: "الكابتن أكّد طلبك", registered: "طلبك بيتحضّر", ready: "طلبك جاهز وجاي لك", rejected: "الكابتن هيعدّي عليك" }[o.status] || "طلبك اتقدّم";
  }
  function guestSheet() {
    if (!G.sheet) { G.shown = null; return ""; }
    var body = "";
    if (G.sheet === "item") {
      var d = G.draft, it = IDX[d.id], cat = CAT[it.cat];
      var unit = typeof it.price === "object" ? it.price[d.size] : it.price;
      body = '<h3>' + it.ar + '</h3><div class="en">' + it.en + '</div>' + (it.desc ? '<p style="color:var(--muted);font-size:14px;margin-top:8px;line-height:1.6">' + it.desc + '</p>' : "") +
        (cat.sizes ? '<div class="lbl">الحجم</div><div class="opts">' + cat.sizes.map(function (s) { return '<button class="opt ' + (d.size === s ? "on" : "") + '" data-a="d-size" data-v="' + s + '">' + (s === "F" ? "عائلي" : "وسط") + ' · <span class="en">' + it.price[s] + '</span></button>'; }).join("") + '</div>' : "") +
        (cat.sides ? '<div class="lbl">الأطباق الجانبية (اختار ٢)</div><div class="opts">' + cat.sides.map(function (s) { return '<button class="opt ' + (d.sides.indexOf(s) >= 0 ? "on" : "") + '" data-a="d-side" data-v="' + s + '">' + s + '</button>'; }).join("") + '</div>' : "") +
        (cat.opts ? '<div class="lbl">السكر</div><div class="opts">' + cat.opts.map(function (s) { return '<button class="opt ' + (d.opt === s ? "on" : "") + '" data-a="d-opt" data-v="' + s + '">' + s + '</button>'; }).join("") + '</div>' : "") +
        '<div class="lbl">ملاحظة للبار أو المطبخ</div><textarea class="note-in" id="d-note" placeholder="مثلًا: من غير تلج، صوص على جنب">' + esc(d.note) + '</textarea>' +
        '<div class="lbl">العدد</div><div class="stepper"><button data-a="d-qty" data-v="-1">−</button><b class="num">' + ar(d.qty) + '</b><button data-a="d-qty" data-v="1">+</button></div>' +
        '<button class="cta gold" data-a="d-add">ضيف للطلب · <span class="en">' + money(unit * d.qty) + '</span></button>';
    } else if (G.sheet === "cart") {
      var t = totals(sumLines(G.cart));
      body = '<h3>طلبك · ترابيزة ' + ar(GT) + '</h3>' +
        G.cart.map(function (l, i) {
          var n = lineNote(l);
          return '<div class="line"><b>' + esc(lineName(l)) + '</b><span class="p">' + money(linePrice(l)) + '</span>' + (n ? '<span class="x">' + esc(n) + '</span><span></span>' : "") +
            '<span class="ctl"><button data-a="c-qty" data-v="' + i + ':-1">−</button><span class="num">' + ar(l.qty) + '</span><button data-a="c-qty" data-v="' + i + ':1">+</button></span></div>';
        }).join("") +
        '<div class="lbl">ملاحظة للطلب كله</div><textarea class="note-in" id="o-note" placeholder="مثلًا: عيد ميلاد، هاتوا الحلو بعد الأكل">' + esc(G.note) + '</textarea>' +
        '<div class="sum"><div><span>الأصناف</span><span class="p">' + money(t.sub) + '</span></div><div><span>خدمة ١٢٪</span><span class="p">' + money(t.service) + '</span></div><div><span>ضريبة ١٤٪</span><span class="p">' + money(t.vat) + '</span></div><div class="tot"><span>الإجمالي</span><span class="p">' + money(t.total) + '</span></div></div>' +
        '<button class="cta" data-a="g-send">ابعت الطلب للكابتن ' + SECT[GT].captain + '</button>' +
        '<p style="text-align:center;font-size:12.5px;color:var(--muted);margin-top:10px">الكابتن بيأكّد الطلب الأول، وبعدها بيتحضّر</p>';
    } else if (G.sheet === "track") {
      var mine = tableOrders(GT);
      var all = []; mine.forEach(function (o) { if (["registered", "ready", "served"].indexOf(o.status) >= 0) all = all.concat(o.items); });
      var tt = totals(sumLines(all));
      body = '<h3>طلباتك · ترابيزة ' + ar(GT) + '</h3>' +
        (mine.length ? mine.map(function (o) {
          var order = ["new", "captain_ok", "registered", "ready", "served"], k = order.indexOf(o.status);
          var st = [["وصل للكابتن " + SECT[o.table].captain, ""], ["الكابتن أكّد", "واتبعت للكاشير"], ["بيتحضّر", "في البار والمطبخ"], ["جاهز", "الكابتن جايبهولك"], ["اتقدّم", "بالهنا والشفا"]];
          return '<div class="ordercard"><div class="top"><span>طلب #<span class="num">' + ar(o.no) + '</span></span>' + tag(o) + '</div>' + itemsList(o.items) +
            '<div class="steps">' + st.map(function (s, i) { return '<div class="stp ' + (i < k || o.status === "served" ? "done" : i === k ? "now" : "") + '"><i>' + (i < k || o.status === "served" ? "✓" : ar(i + 1)) + '</i><div><b>' + s[0] + '</b><span>' + s[1] + '</span></div></div>'; }).join("") + '</div></div>';
        }).join("") : '<p class="empty">لسه مفيش طلبات</p>') +
        (all.length ? '<div class="sum"><div><span>الأصناف</span><span class="p">' + money(tt.sub) + '</span></div><div><span>خدمة ١٢٪ + ضريبة ١٤٪</span><span class="p">' + money(tt.service + tt.vat) + '</span></div><div class="tot"><span>حسابك لحد دلوقتي</span><span class="p">' + money(tt.total) + '</span></div></div>' : "") +
        (mine.length ? '<button class="cta" data-a="g-bill">' + (tableReq(GT, "bill").length ? "الكابتن جايبلك الحساب" : "اطلب الحساب") + '</button>' : "");
    } else if (G.sheet === "thanks") {
      body = '<div style="text-align:center;padding:10px 0 6px"><span class="crown" style="width:72px;height:72px">' + crown() + '</span><h3 style="margin-top:14px">شكرًا لزيارتك</h3><p style="color:var(--muted);margin-top:6px">نتمنى نشوفك تاني في برنسيس</p>' +
        '<div style="font-size:30px;letter-spacing:6px;margin-top:14px;color:var(--gold)">★★★★★</div></div><button class="cta" data-a="close">تمام</button>';
    }
    // slide in only when the sheet first opens, not on every re-render inside it
    var anim = G.shown !== G.sheet; G.shown = G.sheet;
    return '<div class="veil' + (anim ? " anim" : "") + '" data-a="close-veil"><div class="sheet"><div class="grab"></div>' + body + '</div></div>';
  }

  // ===== captain =====
  function renderCaptain() {
    var sec = SECTION[CAP.area];
    document.title = "Princess · الكابتن " + sec.captain;
    var mine = S.orders.filter(function (o) { return o.area === CAP.area && active(o); });
    var nw = mine.filter(function (o) { return o.status === "new"; });
    var rd = mine.filter(function (o) { return o.status === "ready"; });
    var reqs = S.reqs.filter(function (r) { return SECT[r.table].id === CAP.area && !r.capSeen; });
    var bell = nw.length + rd.length + reqs.length;
    var h = '<div class="staff">' + staffTop("الكابتن " + sec.captain,
      '<select data-a="cap-area">' + P.sections.map(function (s) { return '<option value="' + s.id + '"' + (s.id === CAP.area ? " selected" : "") + '>' + s.name + '</option>'; }).join("") + '</select>' +
      '<span class="bell">🔔' + (bell ? '<b class="num">' + ar(bell) + '</b>' : "") + '</span>');
    if (!embedded) {
      var ns = notifState(), standalone = window.matchMedia && matchMedia("(display-mode: standalone)").matches;
      if (ns === "granted") h += '<div class="notif-ask cap ok">🔔 الإشعارات شغالة على الجهاز ده<button data-a="notif-test">جرّب</button></div>';
      else if (ns === "default") h += '<div class="notif-ask cap">🔔 خلّي الطلبات توصلك بإشعار وصوت<button data-a="notif">فعّل الإشعارات</button></div>';
      else if (ns === "denied") h += '<div class="notif-ask cap off">🔕 الإشعارات مقفولة للموقع ده. افتحها من إعدادات المتصفح، من علامة القفل جنب اللينك، وبعدين اعمل ريفرش.</div>';
      else if (isIOS() && !standalone) h += '<div class="notif-ask cap off">📲 على الآيفون: دوس Share وبعدين «Add to Home Screen»، وافتح الشاشة من الأيقونة عشان الإشعارات توصل.</div>';
      else h += '<div class="notif-ask cap off">المتصفح ده مابيدعمش الإشعارات، بس الطلبات هتوصل بصوت وتنبيه على الشاشة.</div>';
    }
    var tabs = [["new", "جديدة", nw.length + reqs.length], ["ready", "جاهزة", rd.length], ["orders", "كل الطلبات", 0], ["tables", "ترابيزاتي", 0]];
    h += '<div class="tabs cap">' + tabs.map(function (t) { return '<button class="' + (CAP.tab === t[0] ? "on" : "") + '" data-a="cap-tab" data-v="' + t[0] + '">' + t[1] + (t[2] ? '<span class="c num">' + ar(t[2]) + '</span>' : "") + '</button>'; }).join("") + '</div>';
    h += '<div class="cap"><div class="list">';
    if (CAP.tab === "new") {
      h += reqs.map(function (r) { return '<div class="reqcard"><i>' + (r.type === "bill" ? "🧾" : "🙋") + '</i><div><b>ترابيزة ' + ar(r.table) + (r.type === "bill" ? " عايزة الحساب" : " بتنادي") + '</b><span>' + ago(r.at) + (r.type === "bill" ? " · الشيك عند الكاشير" : "") + '</span></div><button data-a="cap-req" data-v="' + r.id + '">رايح</button></div>'; }).join("");
      h += nw.map(function (o) {
        return '<div class="card new"><div class="hd"><span class="tno">ترابيزة ' + ar(o.table) + '</span><span class="meta">#' + ar(o.no) + ' · ' + ago(o.at) + ' · من موبايل الزبون</span></div>' + itemsList(o.items) +
          (o.note ? '<div class="onote">📝 ' + esc(o.note) + '</div>' : "") +
          '<div class="acts"><button class="btn dark" data-a="cap-ok" data-v="' + o.id + '">أكّد وابعت للكاشير</button><button class="btn red" data-a="cap-no" data-v="' + o.id + '">رفض</button></div></div>';
      }).join("");
      if (!nw.length && !reqs.length) h += '<p class="empty">مفيش طلبات جديدة في ' + sec.name + '</p>';
    } else if (CAP.tab === "ready") {
      h += rd.map(function (o) {
        return '<div class="card" style="border-color:var(--ok)"><div class="hd"><span class="tno">ترابيزة ' + ar(o.table) + '</span><span class="meta">#' + ar(o.no) + '</span><span class="sp"></span><span class="tag ready">جاهز</span></div>' + itemsList(o.items) +
          '<div class="acts"><button class="btn ok" data-a="cap-serve" data-v="' + o.id + '">اتقدّم للزبون ✓</button></div></div>';
      }).join("") || '<p class="empty">مفيش طلبات جاهزة دلوقتي</p>';
    } else if (CAP.tab === "orders") {
      h += mine.slice().reverse().map(function (o) {
        return '<div class="card"><div class="hd"><span class="tno">ترابيزة ' + ar(o.table) + '</span><span class="meta">#' + ar(o.no) + ' · ' + ago(o.at) + '</span><span class="sp"></span>' + tag(o) + '</div>' + itemsList(o.items) + '</div>';
      }).join("") || '<p class="empty">مفيش طلبات مفتوحة</p>';
    }
    h += '</div>';
    if (CAP.tab === "tables") {
      h += '<div class="tgrid">' + sec.tables.map(function (t) {
        var os = tableOrders(t), cls = "", lbl = "فاضية";
        if (os.length) { cls = "busy"; lbl = "مفتوحة"; }
        if (os.some(function (o) { return o.status === "ready"; })) { cls = "st-ready"; lbl = "جاهز"; }
        if (os.some(function (o) { return o.status === "new"; })) { cls = "st-new"; lbl = "طلب جديد"; }
        if (tableReq(t, "bill").length) { cls = "st-bill"; lbl = "الحساب"; }
        return '<div class="tcell ' + cls + '"><b class="num">' + ar(t) + '</b><span>' + lbl + '</span></div>';
      }).join("") + '</div>';
    }
    h += '</div></div>';
    app.innerHTML = h + fab();
  }

  // ===== cashier =====
  // kept simple on purpose: only the orders captains sent, and the checks that are still open
  function renderCashier() {
    document.title = "Princess · الكاشير";
    var queue = S.orders.filter(function (o) { return o.status === "captain_ok"; });
    var first = {};
    S.orders.forEach(function (o) { if (active(o) && (!first[o.table] || o.at < first[o.table])) first[o.table] = o.at; });
    var open = Object.keys(first).map(Number).filter(function (t) {
      return tableOrders(t).some(function (o) { return ["registered", "ready", "served"].indexOf(o.status) >= 0; });
    }).sort(function (a, b) { return first[a] - first[b]; });
    if (CASH.sel && open.indexOf(CASH.sel) < 0) CASH.sel = null;
    var h = '<div class="staff cashier">' + staffTop("الكاشير", '<button class="pill gold" data-a="z-open">قفل اليوم</button>');
    h += '<div class="cash">';
    h += '<section class="col"><h2>طلبات من الكباتن <span class="c num">' + ar(queue.length) + '</span></h2><div class="scroll">' +
      (queue.map(function (o) {
        return '<div class="card new"><div class="hd"><span class="tno">ترابيزة ' + ar(o.table) + '</span><span class="meta">#' + ar(o.no) + ' · الكابتن ' + SECT[o.table].captain + ' · ' + ago(o.confAt || o.at) + '</span></div>' + itemsList(o.items) +
          (o.note ? '<div class="onote">📝 ' + esc(o.note) + '</div>' : "") +
          '<div class="acts"><button class="btn dark" data-a="reg" data-v="' + o.id + '">سجّل وابعت للتحضير · <span class="en">' + money(sumLines(o.items)) + '</span></button></div></div>';
      }).join("") || '<p class="empty">مفيش طلبات جديدة</p>') + '</div></section>';
    h += '<section class="col"><h2>حسابات مفتوحة <span class="c num">' + ar(open.length) + '</span></h2><div class="scroll">' +
      (open.map(function (t) {
        var os = tableOrders(t), reg = [], pend = 0;
        os.forEach(function (o) { if (["registered", "ready", "served"].indexOf(o.status) >= 0) reg = reg.concat(o.items); else pend++; });
        var bill = tableReq(t, "bill").length;
        return '<button class="otab' + (CASH.sel === t ? " sel" : "") + (bill ? " bill" : "") + '" data-a="sel" data-v="' + t + '">' +
          '<span class="otn num">' + ar(t) + '</span><span class="oti"><b>ترابيزة ' + ar(t) + '</b><span>' + SECT[t].name + ' · من ' + clock(first[t]) + '</span>' +
          (bill ? '<em class="tag req">عايزين الحساب</em>' : pend ? '<em class="tag new">فيه طلب لسه ماتسجلش</em>' : "") + '</span>' +
          '<span class="ott en">' + money(totals(sumLines(reg)).total) + '</span></button>';
      }).join("") || '<p class="empty">مفيش حسابات مفتوحة</p>') +
      (S.closed.length ? '<h2 style="margin-top:8px">فواتير النهارده <span class="c num">' + ar(S.closed.length) + '</span></h2>' +
        S.closed.slice(-5).reverse().map(function (c) {
          return '<div class="clrow"><span><b>#' + c.no + '</b> · ترابيزة ' + ar(c.table) + ' · ' + clock(c.at) + ' · ' + c.method + '</span><span class="en">' + money(c.total) + '</span><button data-a="inv-print" data-v="' + c.no + '" title="اطبع تاني">🖨</button></div>';
        }).join("") : "") + '</div></section>';
    h += '<section class="col' + (CASH.sel ? "" : " nosel") + '" id="check">' + checkPanel() + '</section></div></div>';
    if (CASH.z) h += zReport();
    app.innerHTML = h + previewHtml() + fab();
    fitPreview();
  }
  function checkPanel() {
    var t = CASH.sel;
    if (!t) return '<div class="check center" style="justify-content:center"><p class="empty">اختار حساب مفتوح<br>عشان تشوف الشيك وتقفله</p></div>';
    var os = tableOrders(t), lines = [], pend = [];
    os.forEach(function (o) { if (["registered", "ready", "served"].indexOf(o.status) >= 0) lines = lines.concat(o.items); else pend.push(o); });
    var tt = totals(sumLines(lines));
    var h = '<div class="check"><div class="ch"><b>شيك ترابيزة ' + ar(t) + '</b><span class="chip">' + SECT[t].name + '</span></div>' +
      '<div class="lines">' + (lines.length ? lines.map(function (l) { var n = lineNote(l); return '<div class="ln"><span class="num">' + ar(l.qty) + '×</span><span>' + esc(lineName(l)) + '</span><span class="p">' + money(linePrice(l)) + '</span>' + (n ? '<span class="x">' + esc(n) + '</span>' : "") + '</div>'; }).join("") : '<p class="empty">الترابيزة فاضية</p>') +
      pend.map(function (o) { return '<div class="ln pend"><span>⏳</span><span>طلب #' + ar(o.no) + ' لسه ' + (o.status === "new" ? "مع الكابتن" : "ماتسجّلش") + '</span><span class="p">' + money(sumLines(o.items)) + '</span></div>'; }).join("") + '</div>';
    if (lines.length) {
      h += '<div class="sum"><div><span>الأصناف</span><span class="p">' + money(tt.sub) + '</span></div><div><span>خدمة ١٢٪</span><span class="p">' + money(tt.service) + '</span></div><div><span>ضريبة ١٤٪</span><span class="p">' + money(tt.vat) + '</span></div><div class="tot"><span>الإجمالي</span><span class="p">' + money(tt.total) + ' ج.م</span></div></div>' +
        '<div class="pay">' + ["كاش", "فيزا", "إنستاباي"].map(function (m) { return '<button class="' + (CASH.method === m ? "on" : "") + '" data-a="pay" data-v="' + m + '">' + m + '</button>'; }).join("") + '</div>' +
        (pend.length ? '<div class="warn">فيه طلبات لسه ماتسجلتش. سجّلها الأول، أو ارجع للكابتن.</div>' : "") +
        '<div class="acts"><button class="btn line" data-a="bill-print">🖨 اطبع الشيك للزبون</button></div>' +
        '<button class="cta" data-a="close-check" ' + (pend.length ? 'disabled style="opacity:.45"' : "") + '>اتدفع · اقفل الحساب واطبع الفاتورة</button>' +
        '<label class="apl"><input type="checkbox" data-a="ap-invoice"' + (autoPrint("invoice") ? " checked" : "") + '> اطبع الفاتورة على طول من غير معاينة</label>';
    }
    return h + '</div>';
  }
  function zReport() {
    var open = {}; S.orders.forEach(function (o) { if (active(o)) open[o.table] = 1; });
    var ot = Object.keys(open).map(Number);
    var by = {}, sum = { sub: 0, service: 0, vat: 0, total: 0 };
    S.closed.forEach(function (c) { by[c.method] = (by[c.method] || 0) + c.total; sum.sub += c.sub; sum.service += c.service; sum.vat += c.vat; sum.total += c.total; });
    return '<div class="veil" style="align-items:center" data-a="z-close"><div class="zrep"><h3>تقرير قفل اليوم</h3><p style="color:var(--muted);font-size:13.5px;margin-top:4px">من ' + clock(S.dayStart) + ' لحد ' + clock(Date.now()) + '</p>' +
      '<div style="margin-top:14px"><div class="zrow"><span>عدد الشيكات</span><span class="p">' + S.closed.length + '</span></div>' +
      '<div class="zrow"><span>الأصناف</span><span class="p">' + money(sum.sub) + '</span></div><div class="zrow"><span>الخدمة ١٢٪</span><span class="p">' + money(sum.service) + '</span></div>' +
      '<div class="zrow"><span>الضريبة ١٤٪</span><span class="p">' + money(sum.vat) + '</span></div><div class="zrow" style="font-weight:800"><span>الإجمالي</span><span class="p">' + money(sum.total) + ' ج.م</span></div>' +
      Object.keys(by).map(function (k) { return '<div class="zrow"><span>' + k + '</span><span class="p">' + money(by[k]) + '</span></div>'; }).join("") + '</div>' +
      (ot.length ? '<div class="warn">فيه ' + ar(ot.length) + ' ترابيزات لسه مفتوحة: ' + ot.map(ar).join("، ") + '. اقفلهم الأول عشان تقفل اليوم.</div>' : "") +
      '<div class="acts"><button class="btn line" data-a="z-cancel">رجوع</button><button class="btn line" data-a="z-print">🖨 اطبع التقرير</button><button class="btn dark" data-a="z-do" ' + (ot.length ? 'disabled style="opacity:.45"' : "") + '>اقفل اليوم</button></div></div></div>';
  }

  // ===== bar / kitchen =====
  function renderBar() {
    var st = BAR.st;
    document.title = "Princess · " + P.stations[st];
    var tickets = S.orders.filter(function (o) { return o.stations && o.stations[st] && ["registered", "ready", "served"].indexOf(o.status) >= 0; });
    var lane = function (k) { return tickets.filter(function (o) { return o.stations[st] === k; }); };
    var ready = lane("ready").filter(function (o) { return o.status !== "served"; }).slice(-6);
    var h = '<div class="staff kds fullh">' + staffTop("شاشة " + P.stations[st], '<button class="pill' + (autoPrint("ticket") ? " gold" : "") + '" data-a="ap-ticket">🖨 طباعة تلقائية: ' + (autoPrint("ticket") ? "شغالة" : "مقفولة") + '</button>');
    h += '<div class="tabs">' + Object.keys(P.stations).map(function (k) {
      var n = S.orders.filter(function (o) { return o.stations && o.stations[k] === "new" && o.status === "registered"; }).length;
      return '<button class="' + (k === st ? "on" : "") + '" data-a="st" data-v="' + k + '">' + P.stations[k] + (n ? '<span class="c num">' + ar(n) + '</span>' : "") + '</button>';
    }).join("") + '</div>';
    h += '<div class="lanes">' +
      laneHtml("جديد", "#C8941E", lane("new"), st, "new") +
      laneHtml("بيتحضّر", "#4C8DC0", lane("doing"), st, "doing") +
      laneHtml("جاهز", "#3BA36A", ready, st, "ready") + '</div></div>';
    app.innerHTML = h + previewHtml() + fab();
    fitPreview();
  }
  function laneHtml(title, color, list, st, k) {
    return '<div class="lane"><h2><i style="background:' + color + '"></i>' + title + ' <span class="num" style="opacity:.6">' + ar(list.length) + '</span></h2><div class="scroll">' +
      (list.map(function (o) {
        var mins = Math.round((Date.now() - (o.regAt || o.at)) / 60000);
        return '<div class="tk ' + (k === "ready" ? "done" : "") + '"><div class="th"><b>ترابيزة ' + ar(o.table) + '</b><span>#' + ar(o.no) + '</span><span class="sp' + (k !== "ready" && mins >= 15 ? " late" : "") + '">' + ago(o.regAt || o.at) + '</span></div>' +
          '<div class="tb2">' + itemsList(o.items, st) + (o.note ? '<div class="onote">📝 ' + esc(o.note) + '</div>' : "") + '</div>' +
          '<div class="printed">🖨 اتطبع ' + clock(o.regAt || o.at) + ' · الكابتن ' + SECT[o.table].captain + '<button class="reprint" data-a="tk-print" data-v="' + o.id + '">اطبع البون</button></div>' +
          (k === "new" ? '<div class="acts"><button class="btn gold" data-a="k-start" data-v="' + o.id + '">ابدأ التحضير</button></div>' : "") +
          (k === "doing" ? '<div class="acts"><button class="btn ok" data-a="k-ready" data-v="' + o.id + '">جاهز ✓ بلّغ الكابتن</button></div>' : "") + '</div>';
      }).join("") || '<p class="empty" style="color:#8E8580">فاضي</p>') + '</div></div>';
  }

  // ===== all screens =====
  function renderAll() {
    document.title = "Princess × ترابيزة";
    if (app.querySelector(".all")) return;   // keep the frames alive; they update themselves
    app.innerHTML = '<div class="all"><div class="all-head"><span class="crown">' + crown() + '</span><div><h1>Princess × ترابيزة</h1><p>الزبون بيطلب، والكابتن بيأكّد، والكاشير بيسجّل، والبار بيحضّر. كل الشاشات مربوطة ببعض.</p></div>' +
      '<div class="sp"><button data-a="reset">ابدأ من الأول</button></div></div>' +
      '<div class="all-grid">' +
      panel("الزبون · ترابيزة ١٢", "?t=12#guest", 390, 844, 300) +
      panel("الكابتن كريم · التراس", "?area=B#captain", 390, 844, 300) +
      '<div class="p-bar">' + panel("البار", "?st=bar#bar", 1180, 820, 0) + '</div>' +
      '<div class="p-cash">' + panel("الكاشير", "#cashier", 1440, 860, 0, true) + '</div>' +
      '</div></div>';
    fitFrames();
  }
  function panel(label, src, w, h, dispW, wide) {
    return '<div class="panel"' + (dispW ? ' style="width:' + dispW + 'px"' : "") + '><div class="lbl">' + label + '<a href="./' + src + '" target="_blank">افتحها لوحدها ↗</a></div>' +
      '<div class="frame' + (w > 600 ? " wide" : "") + '" data-w="' + w + '" data-h="' + h + '"><iframe src="./' + src + '" title="' + label + '"></iframe></div></div>';
  }
  function fitFrames() {
    document.querySelectorAll(".frame").forEach(function (f) {
      var w = +f.dataset.w, h = +f.dataset.h, ifr = f.querySelector("iframe");
      var inner = f.clientWidth - (f.offsetWidth - f.clientWidth) * 0;
      var s = f.clientWidth / w;
      ifr.style.width = w + "px"; ifr.style.height = h + "px"; ifr.style.transform = "scale(" + s + ")";
      f.style.height = (h * s + (f.offsetHeight - f.clientHeight)) + "px";
    });
  }
  window.addEventListener("resize", function () { if (VIEW === "all") fitFrames(); });

  // ---------- actions ----------
  document.addEventListener("input", function (e) {
    if (e.target.id === "d-note" && G.draft) G.draft.note = e.target.value;
    if (e.target.id === "o-note") G.note = e.target.value;
  });
  document.addEventListener("change", function (e) {
    if (e.target.dataset.a === "cap-area") { CAP.area = e.target.value; render(); }
    if (e.target.dataset.a === "ap-invoice") setAutoPrint("invoice", e.target.checked);
  });
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-a]"); if (!el || el.tagName === "INPUT") return;
    var a = el.dataset.a, v = el.dataset.v;
    if (a === "close-veil") { if (e.target === el) { G.sheet = null; CASH.z = false; render(); } return; }
    switch (a) {
      // guest
      case "cat": G.cat = v; render(); window.scrollTo(0, 0); return;
      case "item": var it = IDX[v], c = CAT[it.cat]; G.draft = { id: v, qty: 1, size: c.sizes ? "M" : null, sides: [], opt: null, note: "" }; G.sheet = "item"; render(); return;
      case "d-size": G.draft.size = v; render(); return;
      case "d-side": var sd = G.draft.sides, i = sd.indexOf(v); if (i >= 0) sd.splice(i, 1); else { sd.push(v); if (sd.length > 2) sd.shift(); } render(); return;
      case "d-opt": G.draft.opt = v; render(); return;
      case "d-qty": G.draft.qty = Math.max(1, G.draft.qty + +v); render(); return;
      case "d-add":
        var d = G.draft, note = [d.opt, d.note.trim()].filter(Boolean).join(" · ");
        G.cart.push({ id: d.id, qty: d.qty, size: d.size, sides: d.sides.length ? d.sides.slice() : null, note: note });
        G.sheet = null; G.draft = null; render(); return;
      case "sheet": G.sheet = v; render(); return;
      case "close": G.sheet = null; render(); return;
      case "c-qty": var p = v.split(":"), l = G.cart[+p[0]]; l.qty += +p[1]; if (l.qty < 1) G.cart.splice(+p[0], 1); if (!G.cart.length) G.sheet = null; render(); return;
      case "g-send":
        var items = G.cart.slice(), onote = G.note.trim(), no;
        act(function (s) { no = s.nextNo++; s.orders.push({ id: "o" + no + "-" + Date.now().toString(36), no: no, table: GT, area: SECT[GT].id, items: items, note: onote, status: "new", at: Date.now(), src: "guest", stations: {} }); }, { type: "new", table: GT, area: SECT[GT].id });
        G.cart = []; G.note = ""; G.sheet = "track"; render(); return;
      case "g-call":
        if (tableReq(GT, "call").length) return;
        act(function (s) { s.reqs.push({ id: "r" + Date.now(), table: GT, type: "call", at: Date.now() }); }, { type: "call", table: GT, area: SECT[GT].id });
        toast("الكابتن " + SECT[GT].captain + " جاي لك", "", "🙋"); return;
      case "g-bill":
        if (tableReq(GT, "bill").length) return;
        act(function (s) { s.reqs.push({ id: "r" + Date.now(), table: GT, type: "bill", at: Date.now() }); }, { type: "bill", table: GT, area: SECT[GT].id });
        toast("الحساب جاي لك", "الكابتن " + SECT[GT].captain + " هيجيبلك الشيك", "🧾"); G.sheet = null; render(); return;
      // captain
      case "cap-tab": CAP.tab = v; render(); return;
      case "notif": askNotif(); return;
      case "notif-test": beep(); sysNotify("طلب جديد · ترابيزة ١٢", "ده إشعار تجربة"); toast("طلب جديد · ترابيزة ١٢", "ده إشعار تجربة", "🛎"); return;
      case "cap-ok":
        var o1 = find(v);
        act(function (s) { var o = s.orders.filter(function (x) { return x.id === v; })[0]; o.status = "captain_ok"; o.confAt = Date.now(); }, { type: "confirmed", table: o1.table, no: o1.no, area: o1.area });
        toast("اتبعت للكاشير", "ترابيزة " + ar(o1.table), "📝"); return;
      case "cap-no":
        var o2 = find(v);
        act(function (s) { s.orders.filter(function (x) { return x.id === v; })[0].status = "rejected"; }, { type: "rejected", table: o2.table, area: o2.area }); return;
      case "cap-serve":
        var o3 = find(v);
        act(function (s) { s.orders.filter(function (x) { return x.id === v; })[0].status = "served"; }, { type: "served", table: o3.table, area: o3.area }); return;
      case "cap-req":
        var rq = S.reqs.filter(function (r) { return r.id === v; })[0];
        act(function (s) { s.reqs.forEach(function (r) { if (r.id === v) r.capSeen = true; }); if (rq && rq.type === "call") s.reqs = s.reqs.filter(function (r) { return r.id !== v; }); }); return;
      // cashier
      case "reg":
        var o4 = find(v), sts = stationsOf(o4);
        act(function (s) { var o = s.orders.filter(function (x) { return x.id === v; })[0]; o.status = "registered"; o.regAt = Date.now(); o.stations = {}; sts.forEach(function (k) { o.stations[k] = "new"; }); }, { type: "registered", id: o4.id, table: o4.table, no: o4.no, area: o4.area, stations: sts });
        toast("اتسجّل واتبعت للتحضير", "ترابيزة " + ar(o4.table) + " · " + sts.map(function (k) { return P.stations[k]; }).join(" و"), "🖨"); return;
      case "sel": CASH.sel = +v; render(); if (window.innerWidth < 1000) { var ck = document.getElementById("check"); if (ck) ck.scrollIntoView({ behavior: "smooth" }); } return;
      case "pay": CASH.method = v; render(); return;
      case "bill-print":
        var bt = CASH.sel, bl = [];
        tableOrders(bt).forEach(function (o) { if (["registered", "ready", "served"].indexOf(o.status) >= 0) bl = bl.concat(o.items); });
        var bc2 = totals(sumLines(bl));
        preview("شيك ترابيزة " + ar(bt), receiptCheck({ no: (S.nextCheck || 2041) + "-" + bt, table: bt, captain: SECT[bt].captain, lines: bl, sub: bc2.sub, service: bc2.service, vat: bc2.vat, total: bc2.total, at: Date.now() }, false));
        return;
      case "close-check":
        var t = CASH.sel, lines = [];
        tableOrders(t).forEach(function (o) { lines = lines.concat(o.items); });
        var tt = totals(sumLines(lines)), m = CASH.method, rec;
        act(function (s) {
          s.orders.forEach(function (o) { if (o.table === t && active(o)) o.status = "closed"; });
          s.reqs = s.reqs.filter(function (r) { return r.table !== t; });
          s.nextCheck = s.nextCheck || 2041;
          rec = { no: s.nextCheck++, table: t, captain: SECT[t].captain, lines: lines, sub: tt.sub, service: tt.service, vat: tt.vat, total: tt.total, method: m, at: Date.now() };
          s.closed.push(rec);
        }, { type: "closed", table: t, area: SECT[t].id });
        toast("الحساب اتقفل · ترابيزة " + ar(t), money(tt.total) + " ج.م · " + m, "🧾"); CASH.sel = null;
        if (autoPrint("invoice")) { printDoc(receiptCheck(rec, true), "فاتورة #" + rec.no); render(); }
        else preview("فاتورة #" + rec.no, receiptCheck(rec, true));
        return;
      case "inv-print":
        var cr = S.closed.filter(function (c) { return String(c.no) === v; })[0];
        if (cr && cr.lines) preview("فاتورة #" + cr.no, receiptCheck(cr, true)); return;
      case "z-print": preview("تقرير قفل اليوم", receiptZ()); return;
      case "tk-print":
        var tko = find(v); if (tko) preview("بون " + P.stations[BAR.st] + " · ترابيزة " + ar(tko.table), receiptTicket(tko, BAR.st, true)); return;
      case "ap-ticket": setAutoPrint("ticket", !autoPrint("ticket")); toast(autoPrint("ticket") ? "الطباعة التلقائية اشتغلت" : "الطباعة التلقائية اتقفلت", autoPrint("ticket") ? "كل بون جديد هيتطبع أول ما يوصل" : "", "🖨"); render(); return;
      case "prv-print": var pf = app.querySelector(".prv-paper"); try { pf.contentWindow.focus(); pf.contentWindow.print(); } catch (x) { printDoc(PRV.html, PRV.title); } return;
      case "prv-x": PRV = null; render(); return;
      case "prv-close": if (e.target === el) { PRV = null; render(); } return;
      case "z-open": CASH.z = true; render(); return;
      case "z-cancel": CASH.z = false; render(); return;
      case "z-close": if (e.target === el) { CASH.z = false; render(); } return;
      case "z-do":
        var zh = receiptZ();   // the day's report, taken before the day resets
        act(function (s) { s.closed = []; s.dayStart = Date.now(); s.dayNo++; s.orders = s.orders.filter(active); });
        CASH.z = false; toast("اليوم اتقفل", "ويوم جديد بدأ", "✅"); preview("تقرير قفل اليوم", zh); return;
      // bar / kitchen
      case "st": BAR.st = v; render(); return;
      case "k-start": act(function (s) { s.orders.filter(function (x) { return x.id === v; })[0].stations[BAR.st] = "doing"; }); return;
      case "k-ready":
        // the captain hears about it once every station on the order is done
        var o5 = find(v), st = BAR.st;
        var allReady = Object.keys(o5.stations).every(function (k) { return k === st || o5.stations[k] === "ready"; });
        act(function (s) {
          var o = s.orders.filter(function (x) { return x.id === v; })[0];
          o.stations[st] = "ready";
          if (allReady) o.status = "ready";
        }, allReady ? { type: "ready", table: o5.table, no: o5.no, area: o5.area, st: st } : null);
        if (!allReady) toast("جاهز من " + P.stations[st], "مستني " + Object.keys(o5.stations).filter(function (k) { return k !== st; }).map(function (k) { return P.stations[k]; }).join(" و"), "⏳");
        return;
      case "reset": try { localStorage.removeItem(KEY); } catch (x) {} S = seed(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (x) {} if (bc) bc.postMessage({ evt: null }); document.querySelectorAll("iframe").forEach(function (f) { f.contentWindow.location.reload(); }); return;
    }
  });
  function find(id) { return S.orders.filter(function (o) { return o.id === id; })[0]; }

  setInterval(function () { if (VIEW !== "all" && !G.sheet) render(); }, 30000);
  render();
})();
