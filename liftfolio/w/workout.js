(function () {
  "use strict";
  // The address in the App Store. Empty as long as the app is not out.
  var STORE = "";
  var $ = function (id) { return document.getElementById(id); };
  function clean(s, most) { return typeof s === "string" ? Array.from(s.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, " ").replace(/\s+/g, " ").trim()).slice(0, most).join("") : ""; }
  function whole(v, a, b) { return typeof v === "number" && isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : null; }
  function time(s) { var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, "0"); return h ? h + ":" + String(m).padStart(2, "0") + ":" + x : m + ":" + x; }
  function many(n, one) { return n + " " + one + (n === 1 ? "" : "s"); }
  function read(text) {
    if (!text || text.length > 24000 || !/^[A-Za-z0-9_-]+$/.test(text)) return null;
    try {
      var raw = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
      var w = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(raw, function (c) { return c.charCodeAt(0); })));
      if (!w || (w.v !== undefined && w.v !== 1) || !Array.isArray(w.e)) return null;
      var list = w.e.slice(0, 50).map(function (x) {
        if (!x || typeof x !== "object") return null;
        var held = x.t === 1, name = clean(x.n, 80), sets = whole(x.s, 1, 20), reps = whole(x.r, 1, held ? 35940 : 999);
        var kg = typeof x.w === "number" && isFinite(x.w) && x.w > 0 && x.w <= 999 ? x.w : null;
        return name && sets && reps ? { name: name, sets: sets, reps: reps, held: held, kg: kg } : null;
      }).filter(Boolean);
      return list.length ? { name: clean(w.n, 80) || "Workout", pounds: w.u === "lb", list: list } : null;
    } catch (e) { return null; }
  }
  function show() {
    var text = location.hash.slice(1), w = read(text), ol = $("list");
    ol.textContent = ""; ol.hidden = $("open").hidden = $("hint").hidden = !w;
    if (!w) {
      $("name").textContent = "A workout for you";
      $("sum").textContent = text ? "This link is not complete. Ask for it again." : "This page shows a workout that somebody sent.";
      return;
    }
    $("name").textContent = w.name;
    $("sum").textContent = many(w.list.length, "exercise") + " · " + many(w.list.reduce(function (a, x) { return a + x.sets; }, 0), "set");
    w.list.forEach(function (x) {
      var li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span");
      b.textContent = x.name;
      var kg = x.kg === null ? "" : " · " + Math.round((w.pounds ? x.kg / 0.45359237 : x.kg) * 4) / 4 + (w.pounds ? " lb" : " kg");
      s.textContent = x.sets + " × " + (x.held ? time(x.reps) : x.reps) + kg;
      li.append(b, s); ol.append(li);
    });
    $("open").href = "liftfolio://w#" + text;
  }
  if (STORE) { var a = document.createElement("a"); a.href = STORE; a.textContent = "Get Liftfolio in the App Store"; $("store").replaceChildren(a); }
  addEventListener("hashchange", show); show();
})();
