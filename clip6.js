/* أغنية «كل سنة» — مشغّل زي باقي الأغاني + كلمات بتتحرك مع الصوت.
   التشغيل بيبدأ فورًا من الدوسة (مهم لآيفون)، ولو الملف مش راضي يشتغل
   بيكتب سبب واضح تحت الاسم بدل ما يسكت. */
(function () {
  var LY = [
    [4.0, "كل سنة حبك أظل<br>كل عام أموتن عليك"],
    [10.0, "ما أفكر بروحي أبد<br>كل لحظة أفكر بيك"],
    [17.0, "كون الله هاي السنة<br>ننجمع إنت وأنا"],
    [27.0, "صرت أدعي بكل وقت<br>ربي اللي يخليك"],
    [36.5, "كل سنة تبقى إلي"],
    [39.0, "كل عام أضل أني إلك"],
    [41.5, "إنت الحبيب الوفي"],
    [43.5, "ومثل الهوا أحتاج إلك"],
    [45.5, "إنت الحبيب الوفي"],
    [47.5, "ومثل الهوا أحتاج إلك"],
    [49.5, "ما أريد غيرك ما أحب"],
    [51.5, "وحدك تضل بالقلب"],
    [54.0, "ما أريد غيرك ما أحب"],
    [56.0, "وحدك تضل بالقلب"],
    [58.0, "من كثر حبي إلك"],
    [60.5, "أتمنى عمري أنطيك"],
    [62.5, "من كثر حبي إلك"],
    [64.5, "أتمنى عمري أنطيك"]
  ];

  function stat(t) { var s = document.getElementById("clip6Stat"); if (s) s.textContent = t; }

  // الكارت مش بيبان غير من ١٢ بالليل يوم ١ يناير (توقيت القاهرة)، وبعد كده يفضل زيه زي باقي الأغاني.
  var clock = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });
  function openNow() { try { return clock.format(new Date()) >= "2027-01-01"; } catch (e) { return true; } }
  function gate() {
    var sec = document.getElementById("sec-clip6");
    if (!sec) return true;
    if (!openNow()) { if (sec.style.display !== "none") sec.style.display = "none"; return false; }
    if (sec.style.display === "none") { sec.style.display = ""; sec.classList.add("in"); }
    return true;
  }

  function wire(a) {
    if (a.dataset.wired) return;
    a.dataset.wired = "1";
    a.addEventListener("error", function () {
      var c = a.error ? a.error.code : 0;
      stat("مش راضية تشتغل (كود " + c + ") — دوس تاني");
      if (!a.dataset.retried) {
        a.dataset.retried = "1";
        // Try again with a fresh copy, ignoring anything saved before.
        try { a.src = a.getAttribute("src").split("&r=")[0] + "&r=" + Date.now(); a.preload = "auto"; a.load(); } catch (e) {}
      }
    });
    a.addEventListener("waiting", function () { stat("بجيب الأغنية…"); });
    a.addEventListener("stalled", function () { stat("النت واقف…"); });
    a.addEventListener("loadedmetadata", function () { if (a.paused && !a.error) stat("اضغط للتشغيل"); });
  }

  function fill(box, a) {
    if (box.children.length === LY.length) return;
    box.innerHTML = "";
    LY.forEach(function (it) {
      var d = document.createElement("div");
      d.innerHTML = it[1];
      d.addEventListener("click", function () {
        try {
          a.currentTime = it[0] + 0.05;
          if (a.paused) { var p = a.play(); if (p && p.catch) p.catch(function () {}); }
        } catch (e) {}
      });
      box.appendChild(d);
    });
  }

  var bound = null, cur = -1, warmed = false;
  function warm(a) {
    // Load the file as soon as the card is on screen so the tap plays right away.
    if (warmed) return;
    warmed = true;
    try { a.preload = "auto"; a.load(); } catch (e) {}
  }

  function tick() {
    if (!gate()) return;
    var a = document.getElementById("clip6Audio"), box = document.getElementById("clip6Lyr");
    if (!a || !box) return;
    wire(a);
    fill(box, a);
    if (!a.dataset.watch && "IntersectionObserver" in window) {
      a.dataset.watch = "1";
      try {
        new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) warm(a);
        }, { threshold: 0.2 }).observe(document.getElementById("sec-clip6"));
      } catch (e) {}
    }
    var pl = document.getElementById("clip6Player");
    if (pl && !pl.dataset.tap) {
      pl.dataset.tap = "1";
      // Tapping anywhere on the card also plays, in case the button is hard to hit on a phone.
      pl.addEventListener("click", function (e) {
        var a2 = document.getElementById("clip6Audio");
        if (!a2) return;
        var t = e.target;
        if (t && t.closest && (t.closest("#clip6Play") || t.closest("#clip6Bar"))) return;
        if (a2.paused) { var p = a2.play(); if (p && p.catch) p.catch(function () {}); }
      });
    }
    if (bound !== a && window.initClipCard) {
      window.initClipCard({ audio: "clip6Audio", play: "clip6Play", fill: "clip6Fill", bar: "clip6Bar", stat: "clip6Stat" });
      bound = a; cur = -2;
    }
    var t = a.currentTime || 0, i = -1, k;
    for (k = 0; k < LY.length; k++) { if (t >= LY[k][0]) i = k; else break; }
    if (i === cur) return;
    cur = i;
    for (k = 0; k < box.children.length; k++) {
      box.children[k].className = (k === i) ? "on" : (k < i ? "past" : "");
    }
    if (i >= 0 && box.children[i] && box.scrollHeight > box.clientHeight) {
      var el = box.children[i];
      box.scrollTop = el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2;
    }
  }
  setInterval(tick, 250);
})();
