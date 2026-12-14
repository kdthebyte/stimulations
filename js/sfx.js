/* Simulation · soft sounds.
   Small, soothing sounds made on the spot with the Web Audio API (there are no sound files):
   a soft glass note for buttons, a warm wooden note for links and cards, quiet ticks on sliders, a water drop when you tap a picture,
   a little chime when a simulation is complete, gentle tones for right and wrong answers, and a deep soft swell for the big bang.
   Notes come from a pentatonic scale, so any mix of them sounds calm. The speaker button in the top bar turns them on or off
   (remembered on this device). Browsers only allow sound after your first click or tap, so the first click also wakes the sound up. */
(function () {
  var KEY = 'sim-sound';
  var on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  var ctx = null, out = null, room = null, lastAt = {}, rr = 0;
  /* C major pentatonic across two octaves, from C5 */
  var PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4800; lp.Q.value = 0.3;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -22; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.25;
    out = ctx.createGain(); out.gain.value = 0.6;
    out.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
    /* a small soft room (made from fading noise), so notes ring out gently instead of stopping dead */
    room = ctx.createConvolver(); room.buffer = impulse(1.8, 3.2);
    var rg = ctx.createGain(); rg.gain.value = 0.28; room.connect(rg); rg.connect(lp);
    return ctx;
  }
  function impulse(sec, decay) {
    var n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  /* one soft note: a sine with a quiet overtone, a quick but gentle start and a long fade */
  function note(f, t0, dur, vol, partial, pvol, wet) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * (partial || 2);
    g2.gain.value = pvol == null ? 0.16 : pvol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(out);
    if (wet !== 0) { var s = ctx.createGain(); s.gain.value = wet == null ? 1 : wet; g.connect(s); s.connect(room); }
    o.start(t0); o2.start(t0); o.stop(t0 + dur + 0.05); o2.stop(t0 + dur + 0.05);
  }
  /* a water drop: a sine that falls quickly in pitch */
  function drop(t0, f, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * 0.55, t0 + 0.09);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
    o.connect(g); g.connect(out); g.connect(room); o.start(t0); o.stop(t0 + 0.3);
  }
  /* soft breath of noise, for the big bang */
  function whoosh(t0, dur, vol) {
    var n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(1400, t0); f.frequency.exponentialRampToValueAtTime(120, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(out); g.connect(room); src.start(t0); src.stop(t0 + dur);
  }
  /* a short puff of filtered noise (leaves rustling) */
  function noise(t0, dur, vol, type, f) {
    var n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(fl); fl.connect(g); g.connect(out); src.start(t0); src.stop(t0 + dur);
  }
  /* a held tone with a soft start and end; `shape` may change its pitch or add a wobble */
  function tone(t0, dur, vol, type, f0, f1, wob, trem) {
    var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(), amp = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    lp.type = 'lowpass'; lp.frequency.value = 1700;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.12); g.gain.setValueAtTime(vol, t0 + dur - 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    amp.gain.value = 1;
    if (wob) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = wob[0]; lg.gain.value = wob[1]; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur); }
    if (trem) { var l2 = ctx.createOscillator(), lg2 = ctx.createGain(); l2.frequency.value = trem[0]; lg2.gain.value = trem[1]; amp.gain.value = 1 - trem[1]; l2.connect(lg2); lg2.connect(amp.gain); l2.start(t0); l2.stop(t0 + dur); }
    o.connect(lp); lp.connect(amp); amp.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function pick(seed) { return PENTA[Math.abs(seed) % PENTA.length]; }
  function hash(s) { var x = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return x; }

  var SOUNDS = {
    /* buttons: a soft glass note, one of five calm notes */
    tap: function (t, o) { var f = pick(o && o.seed != null ? o.seed : rr++) ; note(f, t, 0.5, 0.05, 3.0, 0.08, 0.8); },
    /* links and cards: a warm, wooden note (like a marimba), a little lower */
    link: function (t, o) { var f = pick(o && o.seed != null ? o.seed : rr++) / 2; note(f, t, 0.7, 0.075, 4.0, 0.12, 0.9); },
    /* sliders: a tiny tick whose pitch follows the slider */
    slide: function (t, o) { var k = Math.max(0, Math.min(1, o && o.v != null ? o.v : 0.5)); note(PENTA[Math.round(k * (PENTA.length - 1))], t, 0.16, 0.025, 2.0, 0.05, 0.4); },
    /* tapping a picture or a simulation: a water drop */
    pop: function (t) { drop(t, 760 + Math.random() * 160, 0.06); },
    /* switching something on or off: two notes, up or down */
    toggle: function (t, o) { var up = !o || o.up !== false; note(up ? 659.25 : 783.99, t, 0.35, 0.05, 2, 0.1); note(up ? 987.77 : 523.25, t + 0.09, 0.5, 0.05, 2, 0.1); },
    /* a simulation is complete: a small rising chime */
    done: function (t) { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { note(f, t + i * 0.09, 1.2, 0.055, 2, 0.12); }); },
    right: function (t) { note(659.25, t, 0.5, 0.06, 2, 0.12); note(880, t + 0.1, 0.9, 0.06, 2, 0.12); },
    wrong: function (t) { note(392, t, 0.45, 0.05, 2, 0.08); note(349.23, t + 0.12, 0.6, 0.045, 2, 0.08); },
    /* plants: a flytrap snapping shut, a pot landing on foam, leaves folding */
    snap: function (t) { drop(t, 520, 0.07); drop(t + 0.015, 210, 0.08); noise(t, 0.12, 0.03, 'bandpass', 1800); },
    thud: function (t) { drop(t, 170, 0.1); },
    rustle: function (t) { noise(t, 0.45, 0.04, 'bandpass', 3200); noise(t + 0.12, 0.35, 0.025, 'bandpass', 4200); },
    /* the flower that hears bees: a bee's buzz, and a low hum that sweeps from 1,000 Hz down to 50 Hz */
    buzz: function (t) { tone(t, 1.8, 0.05, 'sawtooth', 235, 0, [5, 9], [28, 0.35]); },
    hum: function (t) { tone(t, 1.8, 0.09, 'sine', 1000, 50); },
    /* the opening: the fingertip touches the light (a soft rising shimmer) and the big bang (a deep, soft swell) */
    touch: function (t) { [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach(function (f, i) { note(f, t + i * 0.13, 1.6, 0.03 + i * 0.004, 2, 0.1); }); },
    bang: function (t) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + 2.2);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      o.connect(g); g.connect(out); g.connect(room); o.start(t); o.stop(t + 2.7);
      whoosh(t, 2.4, 0.09);
      [261.63, 392, 523.25, 783.99].forEach(function (f, i) { note(f, t + 0.6 + i * 0.07, 3.2, 0.03, 2, 0.1); });
    }
  };

  function play(name, opts) {
    if (!on || !SOUNDS[name]) return;
    /* sound may only start once you have clicked or tapped somewhere on the page */
    var ua = navigator.userActivation, active = ua ? (ua.isActive || ua.hasBeenActive) : true;
    if (!ctx && !active) return;
    if (!start()) return;
    if (ctx.state !== 'running') { if (active) ctx.resume(); else return; }
    /* never pile up: the same sound at most every 60 ms */
    var now = ctx.currentTime, gap = name === 'slide' ? 0.06 : 0.05;
    if (lastAt[name] && now - lastAt[name] < gap) return;
    lastAt[name] = now;
    try { SOUNDS[name](now + 0.005, opts); } catch (e) {}
  }

  /* every click or tap on the page gets its own soft sound */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-sfx="off"]') || t.closest('.sound-btn')) return;
    var el;
    if ((el = t.closest('[data-sfx]'))) { play(el.getAttribute('data-sfx')); return; }
    if (t.closest('input[type="range"]')) return;
    if ((el = t.closest('#themeBtn'))) { play('toggle', { up: !document.documentElement.matches('[data-theme="dark"]') }); return; }
    if ((el = t.closest('.quiz .opt'))) return; /* the quiz plays right or wrong itself */
    if ((el = t.closest('button, .btn, [role="button"], summary, label, input[type="checkbox"], input[type="radio"], select'))) { play('tap', { seed: hash(el.textContent) }); return; }
    if ((el = t.closest('a[href]'))) { play('link', { seed: hash(el.getAttribute('href')) }); return; }
    if (t.closest('canvas, svg, .stage')) play('pop');
  }, true);
  /* sliders: quiet ticks while you drag */
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || t.type !== 'range') return;
    var mn = +t.min || 0, mx = +t.max || 100;
    play('slide', { v: (+t.value - mn) / ((mx - mn) || 1) });
  }, true);

  /* the speaker button in the top bar */
  function draw(btn) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Sounds on. Turn sounds off' : 'Sounds off. Turn sounds on');
    btn.title = on ? 'Sounds on (click to mute)' : 'Sounds off (click to turn on)';
    btn.classList.toggle('muted', !on);
  }
  function wire() {
    var btn = document.getElementById('soundBtn');
    if (!btn) return;
    draw(btn);
    btn.addEventListener('click', function () {
      on = !on;
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
      draw(btn);
      if (on) play('toggle', { up: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();

  window.SFX = { play: play, isOn: function () { return on; } };
})();
