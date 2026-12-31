/* أغنية «كل سنة» — مشغّل زي باقي الأغاني + كلمات بتتحرك مع الصوت.
   الملف بيتحمّل كامل ويتشغّل من الذاكرة (blob) علشان يشتغل على آيفون
   اللي بيعمل مشاكل مع طلبات الـ range في الصوت، وكمان يشتغل من غير نت
   لأن الطلب بيروح للكاش بتاع الموقع. */
(function () {
  var SRC = "song-kol-sana.m4a?v=3";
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

  var blobUrl = null, loading = null;
  function stat(t) { var s = document.getElementById("clip6Stat"); if (s) s.textContent = t; }

  function ready(a) {
    if (blobUrl) { if (a.src !== blobUrl) { a.src = blobUrl; a.load(); } return Promise.resolve(); }
    if (loading) return loading.then(function () { a.src = blobUrl; });
    stat("بجيب الأغنية…");
    loading = fetch(SRC, { cache: "force-cache" }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.arrayBuffer();
    }).then(function (buf) {
      blobUrl = URL.createObjectURL(new Blob([buf], { type: "audio/mp4" }));
      a.src = blobUrl;
      a.load();
      stat("اضغط للتشغيل");
      return blobUrl;
    }).catch(function () {
      stat("اضغط للتشغيل");
      try { a.src = SRC; a.load(); } catch (e) {}
      return SRC;
    });
    return loading;
  }

  function playIt(a) {
    var p = a.play();
    if (p && p.catch) p.catch(function () {});
  }

  function fill(box, a) {
    if (box.children.length === LY.length) return;
    box.innerHTML = "";
    LY.forEach(function (it) {
      var d = document.createElement("div");
      d.innerHTML = it[1];
      d.addEventListener("click", function () {
        var go = function () {
          try {
            a.currentTime = it[0] + 0.05;
            if (a.paused) playIt(a);
          } catch (e) {}
        };
        if (!a.src) ready(a).then(go, go); else go();
      });
      box.appendChild(d);
    });
  }

  var bound = null, cur = -1;
  function tick() {
    var a = document.getElementById("clip6Audio"), box = document.getElementById("clip6Lyr");
    if (!a || !box) return;
    fill(box, a);
    var b = document.getElementById("clip6Play");
    if (b && !b.dataset.pre) {
      b.dataset.pre = "1";
      b.addEventListener("click", function () {
        var au = document.getElementById("clip6Audio");
        if (!au || au.src) return;
        ready(au).then(function () { playIt(au); }, function () {});
      }, true);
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
