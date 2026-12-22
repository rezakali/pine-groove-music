/* Pine Groove Music School: concept site by Ember Codes. No libraries. */
(function () {
  "use strict";
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var params = new URLSearchParams(location.search);
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function money(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }

  var mb = q(".menu-btn"), nav = q("#nav");
  if (mb) mb.addEventListener("click", function () { var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o ? "true" : "false"); mb.textContent = o ? "Close" : "Menu"; });

  /* teacher finder */
  var ff = q("#finder");
  if (ff) {
    if (params.get("ins")) { var r = q('input[name="ins"][value="' + params.get("ins") + '"]', ff); if (r) r.checked = true; }
    function find() {
      var ins = q('input[name="ins"]:checked', ff).value, st = qa('input[name="style"]:checked', ff).map(function (i) { return i.value; }), age = (q('input[name="age"]:checked', ff) || {}).value, days = qa('input[name="day"]:checked', ff).map(function (i) { return i.value; }), n = 0, filtered = ins !== "all" || st.length || age || days.length;
      qa(".teacher").forEach(function (t) {
        var has = function (attr, v) { return t.dataset[attr].split(" ").indexOf(v) > -1; };
        var ok = (ins === "all" || has("ins", ins)) && (!st.length || st.some(function (s) { return has("styles", s); })) && (!age || has("ages", age)) && (!days.length || days.some(function (d) { return has("days", d); }));
        t.hidden = !ok; t.classList.toggle("match", ok && filtered); if (ok) n++;
      });
      q("#t-count").textContent = filtered ? n + (n === 1 ? " teacher matches" : " teachers match") : "All 6 teachers";
      q("#t-none").hidden = n > 0;
    }
    ff.addEventListener("change", find); find();
  }

  /* fee calculator */
  var fc = q("#feecalc");
  if (fc) {
    var students = 1, F = { one: 2800, group: 1600, band: 2200 }, names = { one: "one-to-one", group: "small group", band: "band programme" };
    function fee() {
      var per = +fc.per.value, base = F[fc.type.value] * per, tot = 0;
      for (var i = 0; i < students; i++) tot += base * (i === 0 ? 1 : 0.9);
      q("#students").textContent = students; q("#fee-out").textContent = money(tot);
      q("#fee-detail").textContent = students + (students === 1 ? " student, " : " students, ") + names[fc.type.value] + ", " + (per === 1 ? "one lesson" : "two lessons") + " a week" + (students > 1 ? ", sibling discount included." : ".");
    }
    qa("[data-st]").forEach(function (b) { b.addEventListener("click", function () { students = Math.max(1, Math.min(5, students + +b.dataset.st)); fee(); }); });
    fc.addEventListener("change", fee); fee();
  }

  /* audio helpers */
  var ctx = null;
  function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; }

  /* metronome */
  var metro = q("#metro");
  if (metro) {
    var bpmR = q("#bpm-r"), running = false, beat = 0, next = 0, timer = null, taps = [];
    function name(b) { return b < 60 ? "Largo, very slow" : b < 76 ? "Adagio, slow and relaxed" : b < 108 ? "Andante, a walking pace" : b < 120 ? "Moderato, moderate" : b < 168 ? "Allegro, fast and bright" : b < 200 ? "Presto, very fast" : "Prestissimo, as fast as you can"; }
    function sig() { return +q('input[name="sig"]:checked', metro).value; }
    function dots() { var n = sig(); q("#beats").innerHTML = new Array(n + 1).join("<i></i>"); }
    function show() { q("#bpm").textContent = bpmR.value; q("#tempo-name").textContent = name(+bpmR.value); }
    function click(time, first) {
      var a = ac(), o = a.createOscillator(), g = a.createGain();
      o.frequency.value = first ? 1500 : 1000; g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(0.5, time + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
      o.connect(g).connect(a.destination); o.start(time); o.stop(time + 0.07);
    }
    function light(i) { qa("#beats i").forEach(function (d, k) { d.classList.toggle("on", k === i); d.classList.toggle("first", k === 0); }); }
    function tick() {
      var a = ac();
      while (next < a.currentTime + 0.12) {
        var b = beat % sig(), when = next;
        click(when, b === 0);
        setTimeout(function (bb) { return function () { if (running) light(bb); }; }(b), Math.max(0, (when - a.currentTime) * 1000));
        next += 60 / +bpmR.value; beat++;
      }
    }
    q("#m-go").addEventListener("click", function () {
      running = !running; this.textContent = running ? "Stop" : "Start";
      if (running) { beat = 0; next = ac().currentTime + 0.05; timer = setInterval(tick, 25); tick(); } else { clearInterval(timer); light(-1); }
    });
    q("#m-tap").addEventListener("click", function () {
      var now = performance.now(); taps = taps.filter(function (t) { return now - t < 2500; }); taps.push(now);
      if (taps.length > 1) { var gaps = []; for (var i = 1; i < taps.length; i++) gaps.push(taps[i] - taps[i - 1]); var avg = gaps.reduce(function (s, g) { return s + g; }, 0) / gaps.length; bpmR.value = Math.max(40, Math.min(220, Math.round(60000 / avg))); show(); }
    });
    qa("[data-nudge]", metro).forEach(function (b) { b.addEventListener("click", function () { bpmR.value = +bpmR.value + +b.dataset.nudge; show(); }); });
    bpmR.addEventListener("input", show);
    qa('input[name="sig"]', metro).forEach(function (r) { r.addEventListener("change", function () { dots(); beat = 0; }); });
    dots(); show();
  }

  /* tuner: reference tones + microphone pitch detection */
  var tuner = q("#tuner");
  if (tuner) {
    var NOTES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"], playing = null;
    qa(".strings button", tuner).forEach(function (b) {
      b.addEventListener("click", function () {
        var a = ac(), f = +b.dataset.f, t = a.currentTime;
        if (playing) { try { playing.stop(); } catch (e) {} }
        var o = a.createOscillator(), g = a.createGain(); o.type = "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + 2.6); playing = o;
        qa(".strings button", tuner).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        setTimeout(function () { b.setAttribute("aria-pressed", "false"); }, 2600);
      });
    });
    var stream = null, raf = null;
    function detect(buf, rate) {
      var n = buf.length, rms = 0, i; for (i = 0; i < n; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / n); if (rms < 0.01) return -1;
      var best = -1, bestC = 0, minL = Math.floor(rate / 1000), maxL = Math.floor(rate / 60);
      for (var lag = minL; lag < maxL; lag++) { var c = 0; for (i = 0; i < n - lag; i++) c += buf[i] * buf[i + lag]; if (c > bestC) { bestC = c; best = lag; } }
      return best > 0 ? rate / best : -1;
    }
    function needle(cents) { var a = Math.max(-50, Math.min(50, cents)) * 1.6 * Math.PI / 180; q("#needle").setAttribute("x2", 150 + 96 * Math.sin(a)); q("#needle").setAttribute("y2", 110 - 96 * Math.cos(a)); }
    q("#t-go").addEventListener("click", function () {
      var btn = this;
      if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; cancelAnimationFrame(raf); btn.textContent = "Start microphone tuner"; q("#t-sub").textContent = "Tuner stopped."; return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { q("#t-sub").textContent = "Your browser does not allow microphone access here. Use the reference tones instead."; return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        stream = s; btn.textContent = "Stop tuner";
        var a = ac(), src = a.createMediaStreamSource(s), an = a.createAnalyser(); an.fftSize = 2048; src.connect(an);
        var buf = new Float32Array(an.fftSize);
        (function loop() {
          an.getFloatTimeDomainData(buf);
          var f = detect(buf, a.sampleRate);
          if (f > 0) {
            var n = 12 * Math.log2(f / 440) + 69, r = Math.round(n), cents = Math.round((n - r) * 100);
            q("#t-note").textContent = NOTES[(r % 12 + 12) % 12] + (Math.floor(r / 12) - 1);
            q("#t-sub").textContent = Math.abs(cents) <= 5 ? "In tune · " + f.toFixed(1) + " Hz" : (cents < 0 ? "A little flat (" + cents + " cents), tighten" : "A little sharp (+" + cents + " cents), loosen");
            needle(cents);
          }
          raf = requestAnimationFrame(loop);
        })();
        q("#t-sub").textContent = "Listening… play one string.";
      }).catch(function () { q("#t-sub").textContent = "Microphone permission was not given. The reference tones still work."; });
    });
  }

  /* trial booking */
  var tf = q("#trial");
  if (tf) {
    var days = [], d = new Date(); d.setHours(0, 0, 0, 0);
    while (days.length < 10) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && !(d.getMonth() === 11 && d.getDate() === 25) && !(d.getMonth() === 0 && d.getDate() === 1)) days.push(new Date(d)); }
    q("#tr-day").innerHTML = days.map(function (x, i) { return '<option value="' + i + '">' + FULL[x.getDay()] + ", " + x.getDate() + " " + MON[x.getMonth()] + "</option>"; }).join("");
    var T = qa("option[data-ins]", tf.teacher).map(function (o) { return o; });
    var pt = params.get("teacher");
    if (pt) { var o = q('option[value="' + pt + '"]', tf.teacher); if (o) { tf.ins.value = o.dataset.ins.split(" ")[0]; } }
    function teachers() {
      var keep = tf.teacher.value;
      T.forEach(function (o) { o.hidden = o.disabled = o.dataset.ins.split(" ").indexOf(tf.ins.value) < 0; });
      if (pt) { tf.teacher.value = pt; pt = null; } else if (keep && q('option[value="' + keep + '"]', tf.teacher).disabled) tf.teacher.value = "";
    }
    function slots() {
      var x = days[+tf.day.value], sat = x.getDay() === 6, list = sat ? ["10:00", "11:00", "12:00", "2:00", "3:00", "4:00"] : ["3:00", "4:00", "5:00", "6:00", "7:00"];
      var tday = DAYS[x.getDay()], to = tf.teacher.selectedOptions[0], tdays = null;
      if (to && to.value) { var card = { banshan: "Mon Wed Fri Sat", meghna: "Tue Thu Sat", dapbiang: "Mon Thu Sat", ibalari: "Tue Wed Fri", ronnie: "Wed Sat", asha: "Mon Tue Thu" }[to.value]; tdays = card.split(" "); }
      var off = tdays && tdays.indexOf(tday) < 0;
      q("#tr-slots").innerHTML = list.map(function (s, k) { var busy = off || (x.getDate() + k * 3) % 5 === 0; var pm = sat && k < 2 ? " am" : (sat && k === 2 ? " pm" : " pm"); return '<label><input type="radio" name="slot" value="' + s + pm + '"' + (busy ? " disabled" : "") + "><span>" + s + pm + "</span></label>"; }).join("");
      q("#tr-note").textContent = off ? to.textContent + " does not teach on " + FULL[x.getDay()] + "s. Teaching days: " + tdays.join(", ") + "." : "";
    }
    tf.ins.addEventListener("change", function () { teachers(); slots(); });
    tf.teacher.addEventListener("change", slots); tf.day.addEventListener("change", slots);
    teachers(); slots();
    tf.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = q('input[name="slot"]:checked', tf);
      q("#tr-slot-err").textContent = s ? "" : "Choose a time.";
      q("#tr-name-err").textContent = tf.name.value.trim().length > 1 ? "" : "Please add your name.";
      q("#tr-phone-err").textContent = /^[0-9 +-]{10,15}$/.test(tf.phone.value.trim()) ? "" : "Enter a 10-digit mobile number.";
      if (!s) return (q("#tr-slots input:not(:disabled)") || tf.day).focus();
      if (q("#tr-name-err").textContent) return tf.name.focus();
      if (q("#tr-phone-err").textContent) return tf.phone.focus();
      var x = days[+tf.day.value], box = q("#trial-ok"), tn = tf.teacher.value ? tf.teacher.selectedOptions[0].textContent.split(" ")[0] : "one of our teachers";
      q("p", box).textContent = tf.ins.selectedOptions[0].textContent + " with " + tn + ", " + FULL[x.getDay()] + " " + x.getDate() + " " + MON[x.getMonth()] + " at " + s.value + ". Pay ₹300 at the school. On a real site we would text a confirmation. This is a concept, so nothing was sent.";
      tf.hidden = true; box.hidden = false; box.focus();
    });
  }
})();
