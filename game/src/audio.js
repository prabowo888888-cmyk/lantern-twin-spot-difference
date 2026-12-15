// audio.js — every sound is a WebAudio oscillator; the game ships no audio
// files. A find chimes upward, a miss thuds low, a win arpeggiates.

export class HarborAudio {
  constructor() { this.ctx = null; }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, seconds, { type = 'sine', delay = 0, gain = 0.16 } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0); osc.stop(t0 + seconds + 0.02);
  }

  found(streak) { // pitch climbs with the streak, so chains feel earned
    const base = 620 + Math.min(streak, 8) * 45;
    this.tone(base, 0.16, { type: 'triangle' });
    this.tone(base * 1.5, 0.22, { type: 'triangle', delay: 0.07 });
  }
  wrong() { this.tone(150, 0.25, { type: 'sawtooth', gain: 0.07 }); }
  hint() { this.tone(880, 0.3, { type: 'sine', gain: 0.1 }); this.tone(1174, 0.35, { delay: 0.1, gain: 0.08 }); }
  click() { this.tone(440, 0.06, { type: 'triangle', gain: 0.06 }); }
  win() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.4, { type: 'triangle', delay: i * 0.13 })); }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.45, { type: 'triangle', delay: i * 0.18, gain: 0.12 })); }
  tick() { this.tone(990, 0.05, { gain: 0.05 }); }
}
