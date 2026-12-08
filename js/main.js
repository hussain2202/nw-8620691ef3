/* ==========================================================================
   A Little World For Nermin — main script
   No dependencies. Everything is progressive: if a piece is missing, the
   rest of the page keeps working.
   ========================================================================== */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var sleep = function (ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  };

  /* ======================================================================
     1. AMBIENT — floating rose petals + soft dust
     ====================================================================== */
  (function ambient() {
    var canvas = $('#ambientCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, dpr = 1;
    var petals = [], dust = [];
    var running = true;
    var raf = null;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function rand(a, b) { return a + Math.random() * (b - a); }

    function build() {
      var count = w < 640 ? 14 : w < 1100 ? 22 : 30;
      petals = [];
      for (var i = 0; i < count; i++) {
        petals.push({
          x: rand(-40, w + 40),
          y: rand(-h, h),
          s: rand(7, 17),
          vy: rand(0.14, 0.42),
          vx: rand(-0.16, 0.16),
          rot: rand(0, Math.PI * 2),
          vr: rand(-0.006, 0.006),
          sway: rand(0.4, 1.5),
          phase: rand(0, Math.PI * 2),
          alpha: rand(0.18, 0.5),
          hue: rand(335, 350)
        });
      }
      var dcount = w < 640 ? 26 : 46;
      dust = [];
      for (var j = 0; j < dcount; j++) {
        dust.push({
          x: rand(0, w), y: rand(0, h),
          r: rand(0.5, 1.9),
          vy: rand(-0.14, -0.03),
          vx: rand(-0.06, 0.06),
          alpha: rand(0.06, 0.34)
        });
      }
    }

    function petalPath(cx, cy, s, rot) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.6, s * 0.7, s * 0.75, 0, s);
      ctx.bezierCurveTo(-s * 0.7, s * 0.75, -s * 0.95, -s * 0.6, 0, -s);
      ctx.restore();
    }

    function frame(t) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < dust.length; i++) {
        var d = dust[i];
        d.y += d.vy;
        d.x += d.vx;
        if (d.y < -6) { d.y = h + 6; d.x = rand(0, w); }
        if (d.x < -6) d.x = w + 6;
        if (d.x > w + 6) d.x = -6;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,215,226,' + d.alpha + ')';
        ctx.fill();
      }

      for (var k = 0; k < petals.length; k++) {
        var p = petals[k];
        p.y += p.vy;
        p.x += p.vx + Math.sin((t / 2600) + p.phase) * p.sway * 0.22;
        p.rot += p.vr;
        if (p.y - p.s > h + 20) {
          p.y = -20;
          p.x = rand(-30, w + 30);
        }
        var g = ctx.createLinearGradient(p.x, p.y - p.s, p.x, p.y + p.s);
        g.addColorStop(0, 'hsla(' + p.hue + ',85%,78%,' + p.alpha + ')');
        g.addColorStop(1, 'hsla(' + (p.hue - 12) + ',72%,42%,' + (p.alpha * 0.55) + ')');
        petalPath(p.x, p.y, p.s, p.rot);
        ctx.fillStyle = g;
        ctx.fill();
      }
      raf = window.requestAnimationFrame(frame);
    }

    function start() {
      if (reduced) {
        // one static frame, no animation loop
        running = true;
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < petals.length; i++) {
          var p = petals[i];
          petalPath(p.x, p.y, p.s, p.rot);
          ctx.fillStyle = 'hsla(' + p.hue + ',80%,70%,' + (p.alpha * 0.7) + ')';
          ctx.fill();
        }
        return;
      }
      if (raf) window.cancelAnimationFrame(raf);
      running = true;
      raf = window.requestAnimationFrame(frame);
    }

    size();
    start();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { size(); start(); }, 220);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        running = false;
        if (raf) window.cancelAnimationFrame(raf);
        raf = null;
      } else if (!raf) {
        start();
      }
    });
  })();

  /* ======================================================================
     2. SCROLL PROGRESS
     ====================================================================== */
  (function progress() {
    var bar = $('#progressBar');
    if (!bar) return;
    var ticking = false;
    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.pageYOffset / max) * 100 : 0;
      bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  })();

  /* ======================================================================
     3. REVEAL ON SCROLL
     ====================================================================== */
  (function reveal() {
    var items = $$('.reveal');
    if (!items.length) return;

    // small stagger inside repeated groups
    $$('.gallery .shot').forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i, 6) * 60 + 'ms';
    });
    $$('.promises__grid .promise').forEach(function (el, i) {
      el.style.transitionDelay = i * 110 + 'ms';
    });

    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  })();

  /* ======================================================================
     4. TOAST
     ====================================================================== */
  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-in');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-in');
    }, ms || 3200);
  }

  /* ======================================================================
     5. MUSIC PLAYER — real audio + Web Audio visualizer
     ====================================================================== */
  var Music = (function () {
    var audio = $('#audio');
    var player = $('#player');
    var toggle = $('#playerToggle');
    var muteBtn = $('#playerMute');
    var heroBtn = $('#heroMusicBtn');
    var startBtn = $('#startBtn');
    var vizBars = $$('#viz span');

    if (!audio) return { play: function () {}, toggle: function () {}, isPlaying: function () { return false; } };

    var actx = null;
    var analyser = null;
    var sourceNode = null;
    var freqData = null;
    var rafId = null;
    var synth = true;      // fallback when the analyser is unavailable
    var unavailable = false;
    var wantsPlay = false;

    audio.loop = true;
    audio.volume = 0.9;
    audio.preload = 'auto';

    function showPlayer() {
      if (player && !unavailable) player.hidden = false;
    }

    function markUnavailable() {
      unavailable = true;
      if (player) player.hidden = true;
      if (heroBtn) {
        heroBtn.disabled = true;
        heroBtn.setAttribute('aria-hidden', 'true');
        heroBtn.style.display = 'none';
      }
    }

    /* --- visualizer --- */
    function bands() {
      if (!analyser) return null;
      analyser.getByteFrequencyData(freqData);
      var n = freqData.length;                 // 64 with fftSize 128
      var out = [];
      var edges = [0, 3, 7, 13, 22, n];        // 5 perceptual bands
      for (var b = 0; b < 5; b++) {
        var sum = 0, count = 0;
        for (var i = edges[b]; i < edges[b + 1]; i++) { sum += freqData[i]; count++; }
        out.push(count ? (sum / count) / 255 : 0);
      }
      return out;
    }

    function paint(values) {
      for (var i = 0; i < vizBars.length; i++) {
        var v = values ? values[i] : 0;
        var scale = 0.14 + Math.min(1, v * 1.45) * 0.86;
        vizBars[i].style.transform = 'scaleY(' + scale.toFixed(3) + ')';
      }
    }

    function loop() {
      if (audio.paused) { paint(null); return; }
      var values = bands();
      if (!values && synth) {
        var t = Date.now() / 190;
        values = vizBars.map(function (_, i) {
          return 0.25 + Math.abs(Math.sin(t + i * 0.9)) * 0.55;
        });
      }
      paint(values);
      rafId = window.requestAnimationFrame(loop);
    }

    function startLoop() {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = null;
      paint(null);
    }

    function initAnalyser() {
      return; /* Web Audio routing silences audio on some Android browsers; visualizer is synthetic */
      if (actx || synth) return;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { synth = true; return; }
        actx = new AC();
        analyser = actx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.75;
        freqData = new Uint8Array(analyser.frequencyBinCount);
        sourceNode = actx.createMediaElementSource(audio);
        sourceNode.connect(analyser);
        analyser.connect(actx.destination);
      } catch (err) {
        // MediaElementSource can be blocked (e.g. file:// or a locked context).
        // Keep the music working and fall back to a synthetic animation.
        synth = true;
        analyser = null;
        freqData = null;
        try { if (actx && actx.close) actx.close(); } catch (e) { /* ignore */ }
        actx = null;
      }
    }

    function setPlayingUI(playing) {
      if (player) player.classList.toggle('is-playing', playing);
      if (toggle) {
        toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
        toggle.setAttribute('aria-label', playing ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى');
      }
      if (heroBtn) heroBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      if (startBtn) startBtn.classList.toggle('is-playing', playing);
      if (playing) startLoop(); else stopLoop();
    }

    function play() {
      wantsPlay = true;
      showPlayer();
      var p;
      try {
        if (audio.error) { audio.load(); }
        p = audio.play();
      } catch (err) {
        setPlayingUI(false);
        toast('مش عارف أشغل الأغنية، جربي تدوسي تاني 🎵');
        return Promise.resolve(false);
      }
      if (p && typeof p.then === 'function') {
        return p.then(function () {
          setPlayingUI(true);
          return true;
        }).catch(function (err) {
          setPlayingUI(false);
          if (err && err.name === 'NotAllowedError') {
            toast('دوسي على زرار الموسيقى عشان تشتغل 🎵');
          } else {
            toast('الأغنية بتحمل... دوسي تاني بعد ثانية 🎵');
            try { audio.load(); } catch (e) { /* ignore */ }
          }
          return false;
        });
      }
      setPlayingUI(true);
      return Promise.resolve(true);
    }

    function pause() {
      wantsPlay = false;
      try { audio.pause(); } catch (err) { /* ignore */ }
      setPlayingUI(false);
    }

    function togglePlay() {
      if (audio.paused) play(); else pause();
    }

    function toggleMute() {
      audio.muted = !audio.muted;
      if (muteBtn) {
        muteBtn.classList.toggle('is-muted', audio.muted);
        muteBtn.setAttribute('aria-pressed', audio.muted ? 'true' : 'false');
        muteBtn.setAttribute('aria-label', audio.muted ? 'تشغيل الصوت' : 'كتم الصوت');
      }
      if (player) player.classList.toggle('is-muted', audio.muted);
    }

    audio.addEventListener('playing', function () { setPlayingUI(true); });
    audio.addEventListener('pause', function () { setPlayingUI(false); });
    audio.addEventListener('ended', function () {
      // loop is on, so this only fires if looping is unavailable
      setPlayingUI(false);
      if (wantsPlay) play();
    });
    audio.addEventListener('error', function () { setPlayingUI(false); showPlayer(); });
    audio.addEventListener('stalled', function () { try { audio.load(); } catch (e) { /* ignore */ } if (wantsPlay) { setTimeout(function () { audio.play().catch(function () {}); }, 300); } });
    audio.addEventListener('waiting', function () { if (player) player.classList.add('is-loading'); });
    audio.addEventListener('canplay', function () { if (player) player.classList.remove('is-loading'); });

    if (toggle) toggle.addEventListener('click', function () { togglePlay(); });
    if (muteBtn) muteBtn.addEventListener('click', function () { toggleMute(); });
    if (heroBtn) heroBtn.addEventListener('click', function () { togglePlay(); });

    // Reveal the player as soon as we know the track can load. If it can't,
    // the player stays hidden instead of showing a dead control.
    audio.addEventListener('loadedmetadata', showPlayer, { once: true });
    showPlayer();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopLoop();
      else if (!audio.paused) startLoop();
    });

    return {
      play: play,
      pause: pause,
      toggle: togglePlay,
      isPlaying: function () { return !audio.paused; }
    };
  })();

  /* ======================================================================
     6. HERO — start the story
     ====================================================================== */
  (function hero() {
    var startBtn = $('#startBtn');
    var target = $('#memories');
    if (!startBtn || !target) return;
    startBtn.addEventListener('click', function () {
      // first tap is the gesture that lets the music start
      if (!Music.isPlaying()) Music.play();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  })();

  /* ======================================================================
     7. GALLERY LIGHTBOX
     ====================================================================== */
  (function lightbox() {
    var box = $('#lightbox');
    var img = $('#lbImage');
    var counter = $('#lbCount');
    var btnPrev = $('#lbPrev');
    var btnNext = $('#lbNext');
    var btnClose = $('#lbClose');
    var shots = $$('#gallery .shot');
    if (!box || !img || !shots.length) return;

    var sources = shots.map(function (s) { return s.getAttribute('data-full'); });
    var current = 0;
    var lastFocus = null;

    function preload(i) {
      var src = sources[(i + sources.length) % sources.length];
      if (src) { var im = new Image(); im.src = src; }
    }

    function render(i) {
      current = (i + sources.length) % sources.length;
      img.src = sources[current];
      img.alt = 'ذكرى رقم ' + (current + 1);
      if (counter) counter.textContent = (current + 1) + ' / ' + sources.length;
      preload(current + 1);
      preload(current - 1);
    }

    function open(i) {
      lastFocus = document.activeElement;
      render(i);
      box.hidden = false;
      document.body.classList.add('is-locked');
      window.requestAnimationFrame(function () { box.classList.add('is-open'); });
      if (btnClose) btnClose.focus({ preventScroll: true });
    }

    function close() {
      box.classList.remove('is-open');
      document.body.classList.remove('is-locked');
      setTimeout(function () {
        box.hidden = true;
        img.src = '';
      }, 430);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    shots.forEach(function (shot, i) {
      shot.setAttribute('tabindex', '0');
      shot.setAttribute('role', 'button');
      shot.setAttribute('aria-label', 'افتحي الصورة رقم ' + (i + 1) + ' بحجم كبير');
      shot.addEventListener('click', function () { open(i); });
      shot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(i);
        }
      });
    });

    if (btnClose) btnClose.addEventListener('click', close);
    if (btnPrev) btnPrev.addEventListener('click', function () { render(current - 1); });
    if (btnNext) btnNext.addEventListener('click', function () { render(current + 1); });
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.classList.contains('lightbox__figure')) close();
    });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); render(current + 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); render(current - 1); }
    });

    var startX = null, startY = null;
    box.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - startX;
      var dy = t.clientY - startY;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        render(dx < 0 ? current + 1 : current - 1);
      }
      startX = startY = null;
    }, { passive: true });
  })();

  /* ======================================================================
     8. LETTER — envelope + word-by-word reveal
     ====================================================================== */
  (function letter() {
    var envelope = $('#envelope');
    var card = $('#letterCard');
    var body = $('#letterBody');
    var skip = $('#letterSkip');
    if (!envelope || !card || !body) return;

    var opened = false;
    var revealed = false;
    var queue = [];
    var timers = [];

    function buildQueue() {
      queue = [];
      $$('p', body).forEach(function (p, pIndex) {
        var words = (p.textContent || '').trim().split(/\s+/);
        p.textContent = '';
        words.forEach(function (word, wIndex) {
          var span = document.createElement('span');
          span.className = 'word';
          span.textContent = word;
          p.appendChild(span);
          if (wIndex < words.length - 1) p.appendChild(document.createTextNode(' '));
          queue.push({ el: span, gap: 0 });
        });
        if (pIndex < $$('p', body).length - 1) {
          queue.push({ el: null, gap: 420 });
        }
      });
    }

    function revealAll() {
      timers.forEach(clearTimeout);
      timers = [];
      queue.forEach(function (item) {
        if (item.el) item.el.classList.add('is-in');
      });
      revealed = true;
      if (skip) skip.hidden = true;
    }

    function runReveal() {
      if (revealed) return;
      if (reduced) { revealAll(); return; }
      var t = 0;
      queue.forEach(function (item) {
        if (item.gap) { t += item.gap; return; }
        t += 92 + Math.random() * 34;
        timers.push(setTimeout(function () { item.el.classList.add('is-in'); }, t));
      });
      timers.push(setTimeout(function () {
        revealed = true;
        if (skip) skip.hidden = true;
      }, t + 400));
    }

    function open() {
      if (opened) return;
      opened = true;
      envelope.classList.add('is-open');
      envelope.setAttribute('aria-expanded', 'true');
      buildQueue();

      var h = card.querySelector('.letter-card__inner');
      card.classList.add('is-open');
      card.style.maxHeight = (h ? h.scrollHeight + 40 : 1400) + 'px';

      setTimeout(function () {
        envelope.classList.add('is-done');
        card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        runReveal();
      }, reduced ? 30 : 720);

      // keep the card tall enough after fonts settle / on resize
      setTimeout(function () {
        if (h) card.style.maxHeight = h.scrollHeight + 60 + 'px';
      }, 1400);
    }

    envelope.addEventListener('click', open);
    envelope.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
    if (skip) skip.addEventListener('click', revealAll);

    window.addEventListener('resize', function () {
      if (!opened) return;
      var h = card.querySelector('.letter-card__inner');
      if (h) card.style.maxHeight = h.scrollHeight + 60 + 'px';
    });
  })();

  /* ======================================================================
     9. HEART BURST
     ====================================================================== */
  var Burst = (function () {
    var canvas = $('#burstCanvas');
    if (!canvas || !canvas.getContext) return { fire: function () {} };
    var ctx = canvas.getContext('2d');
    var parts = [];
    var raf = null;
    var dpr = 1;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    function heart(cx, cy, s, rot, color, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(s / 16, s / 16);
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(-14, -4, -8, -16, 0, -8);
      ctx.bezierCurveTo(8, -16, 14, -4, 0, 8);
      ctx.closePath();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    }

    function frame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      var alive = 0;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.995;
        p.rot += p.vr;
        p.life -= 1;
        if (p.life > 0 && p.y < window.innerHeight + 80) {
          alive++;
          heart(p.x, p.y, p.s, p.rot, p.color, Math.max(0, Math.min(1, p.life / p.maxLife)));
        }
      }
      if (alive > 0) {
        raf = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        raf = null;
      }
    }

    function fire(x, y, amount) {
      if (reduced) return;
      var colors = ['#ff6f95', '#ff9ab4', '#ffd7e2', '#e0446f', '#fff0f4'];
      var n = amount || 44;
      for (var i = 0; i < n; i++) {
        var angle = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        var speed = 2.4 + Math.random() * 6.4;
        var life = 90 + Math.random() * 70;
        parts.push({
          x: x, y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          g: 0.12 + Math.random() * 0.1,
          s: 10 + Math.random() * 22,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.12,
          color: colors[(Math.random() * colors.length) | 0],
          life: life, maxLife: life
        });
      }
      if (!raf) raf = window.requestAnimationFrame(frame);
    }

    return { fire: fire };
  })();

  /* ======================================================================
     10. FORGIVENESS
     ====================================================================== */
  (function forgiveness() {
    var yes = $('#forgiveYes');
    var no = $('#forgiveNo');
    var answer = $('#forgiveAnswer');
    if (!answer) return;

    function notify(msg) {
      try {
        var url = 'https://ntfy.sh/nw-69d3578416ef2473287caca9';
        if (navigator.sendBeacon && navigator.sendBeacon(url, msg)) return;
        fetch(url, { method: 'POST', body: msg, mode: 'no-cors', keepalive: true }).catch(function () {});
      } catch (e) { /* never affect the page */ }
    }

    function show(html, kind) {
      answer.innerHTML = '<div class="answer-card ' + (kind || '') + '">' + html + '</div>';
    }

    if (yes) {
      yes.addEventListener('click', function () {
        notify('نرمين دوست: خلاص سامحتك ❤️');
        var r = yes.getBoundingClientRect();
        Burst.fire(r.left + r.width / 2, r.top + r.height / 2, 52);
        show(
          '<strong>أحلى خبر في الدنيا! ❤️</strong>' +
          '<p>بحبك يا نرمين، ووعد مني أحافظ على ابتسامتك.</p>',
          'answer-card--warm'
        );
        setTimeout(function () {
          var r2 = yes.getBoundingClientRect();
          Burst.fire(r2.left + r2.width / 2, r2.top + r2.height / 2, 26);
        }, 420);
        answer.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      });
    }

    if (no) {
      no.addEventListener('click', function () {
        notify('نرمين دوست: لسه زعلانة');
        show(
          '<p>حقك عليا يا نرمين، خدي وقتك، وأنا مستعد أسمعك وأفهمك. ❤️</p>',
          'answer-card--soft'
        );
      });
    }
  })();

})();
