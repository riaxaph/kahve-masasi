(function (root) {
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem('km_muted') === '1';
  } catch (_) {}

  function ensureCtx() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainVal = 0.08, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  const Sound = {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      try {
        localStorage.setItem('km_muted', muted ? '1' : '0');
      } catch (_) {}
      return muted;
    },
    card() {
      tone(320, 0.06, 'triangle', 0.09);
      tone(520, 0.04, 'sine', 0.04, 0.02);
    },
    tile() {
      tone(190, 0.05, 'square', 0.07);
      tone(420, 0.04, 'triangle', 0.06, 0.015);
    },
    turn() {
      tone(587.33, 0.1, 'sine', 0.06);
      tone(880, 0.14, 'sine', 0.06, 0.09);
    },
    pisti() {
      tone(523.25, 0.1, 'triangle', 0.1);
      tone(659.25, 0.1, 'triangle', 0.1, 0.08);
      tone(783.99, 0.16, 'triangle', 0.11, 0.16);
      tone(1046.5, 0.28, 'sine', 0.1, 0.24);
    },
    bluff() {
      tone(220, 0.14, 'sawtooth', 0.07);
      tone(165, 0.22, 'sawtooth', 0.08, 0.13);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, 0.18, 'triangle', 0.09, i * 0.09);
      });
    },
    notify() {
      tone(740, 0.08, 'sine', 0.05);
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Sound;
  } else {
    root.KM = root.KM || {};
    root.KM.Sound = Sound;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
