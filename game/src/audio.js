// Lanternfall Duel — WebAudio harbor music and sound effects, no assets.
window.LF = window.LF || {};
(function () {
  'use strict';
  var ctx = null, master = null, muted = false, musicTimer = null, step = 0;
  // Gentle pentatonic harbor loop: plucked notes over a soft drone.
  var MELODY = [392, 440, 523.25, 587.33, 523.25, 440, 392, 329.63, 392, 440, 659.25, 587.33, 523.25, 440, 392, 293.66];
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
      startMusic();
      return true;
    } catch (e) { return false; }
  }
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ctx || muted) return;
    var t = ctx.currentTime + (when || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function startMusic() {
    if (musicTimer) return;
    musicTimer = setInterval(function () {
      if (!ctx || muted) return;
      var n = MELODY[step % MELODY.length];
      tone(n, 0.55, 'triangle', 0.07);
      if (step % 4 === 0) tone(n / 2, 1.6, 'sine', 0.06);
      if (step % 8 === 4) tone(n * 1.5, 0.4, 'sine', 0.035, 0.12);
      step++;
    }, 430);
  }
  var SFX = {
    play: function () { tone(520, 0.18, 'triangle', 0.16, 0, 880); },
    light: function () { tone(880, 0.25, 'sine', 0.14); tone(1318, 0.3, 'sine', 0.1, 0.07); },
    snuff: function () { tone(420, 0.3, 'sawtooth', 0.05, 0, 110); },
    hit: function () { tone(160, 0.22, 'square', 0.1, 0, 70); },
    heal: function () { tone(659, 0.3, 'sine', 0.12); tone(988, 0.35, 'sine', 0.1, 0.1); },
    draw: function () { tone(700, 0.12, 'triangle', 0.08, 0, 980); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.5, 'triangle', 0.16, i * 0.14); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.6, 'sine', 0.14, i * 0.18); }); },
    click: function () { tone(760, 0.08, 'triangle', 0.1); },
    draft: function () { [784, 988, 1175].forEach(function (f, i) { tone(f, 0.4, 'triangle', 0.13, i * 0.1); }); }
  };
  LF.audio = {
    ensure: ensure,
    sfx: function (name) { if (ensure() && SFX[name]) SFX[name](); },
    toggleMute: function () {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted: function () { return muted; }
  };
})();
