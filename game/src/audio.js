// Sunpetal Acres — sound: every note and splash is synthesised live with the
// Web Audio API. No audio files, no network, just oscillators and filtered
// noise shaped into the garden's own small voice.

/** A pentatonic ladder the melody walks, in hertz. */
const MELODY_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
const BASS_NOTES = [130.81, 174.61, 196.0, 146.83];

export function createAudio() {
  const audio = {
    ctx: null,
    muted: false,
    musicOn: true,
    musicTimer: null,
    step: 0,

    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return true;
      }
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      this.ctx = new Ctor();
      return true;
    },

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) this.stopMusic();
      else this.startMusic();
      return this.muted;
    },

    /** One short tone: frequency, seconds, shape and loudness. */
    tone(freq, seconds, type, gainValue, when = 0) {
      if (!this.ensure() || this.muted) return;
      const start = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(gainValue, 0.001), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + seconds + 0.05);
    },

    /** A burst of filtered noise: the water splash and the soft dig. */
    noise(seconds, filterFreq, gainValue, when = 0) {
      if (!this.ensure() || this.muted) return;
      const start = this.ctx.currentTime + when;
      const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainValue, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
      source.connect(filter).connect(gain).connect(this.ctx.destination);
      source.start(start);
    },
  };
  return audio;
}

// ---- Named garden sounds, each a small phrase of tones and noise. ----

export function playTill(audio) {
  audio.noise(0.16, 900, 0.16);
  audio.tone(140, 0.12, 'triangle', 0.08);
}

export function playPlant(audio) {
  audio.tone(660, 0.12, 'sine', 0.1);
  audio.tone(880, 0.18, 'sine', 0.1, 0.07);
}

export function playWater(audio) {
  audio.noise(0.5, 2400, 0.14);
  audio.tone(520, 0.3, 'sine', 0.03, 0.05);
  audio.tone(392, 0.3, 'sine', 0.03, 0.12);
}

export function playHarvest(audio) {
  audio.tone(784, 0.14, 'triangle', 0.12);
  audio.tone(988, 0.14, 'triangle', 0.12, 0.09);
  audio.tone(1175, 0.26, 'triangle', 0.12, 0.18);
}

export function playCoin(audio) {
  audio.tone(1319, 0.1, 'sine', 0.1);
  audio.tone(1760, 0.22, 'sine', 0.1, 0.08);
}

export function playError(audio) {
  audio.tone(180, 0.18, 'square', 0.05);
}

export function playPest(audio) {
  audio.tone(220, 0.1, 'sawtooth', 0.05);
  audio.tone(330, 0.12, 'sawtooth', 0.05, 0.08);
}

export function playSeason(audio) {
  audio.tone(523.25, 0.2, 'sine', 0.1);
  audio.tone(659.25, 0.2, 'sine', 0.1, 0.14);
  audio.tone(783.99, 0.34, 'sine', 0.1, 0.28);
}

export function playQuest(audio) {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => audio.tone(freq, 0.22, 'triangle', 0.11, i * 0.1));
}

// ---- A gentle music loop: a slow pentatonic walk over a low root. ----

export function startMusic(audio) {
  if (!audio.ensure() || audio.muted || audio.musicTimer) return;
  audio.step = 0;
  audio.musicTimer = window.setInterval(() => {
    if (audio.muted || !audio.musicOn) return;
    const step = audio.step;
    const note = MELODY_NOTES[step % MELODY_NOTES.length];
    audio.tone(note, 0.9, 'sine', 0.035);
    if (step % 4 === 0) audio.tone(BASS_NOTES[(step / 4) % BASS_NOTES.length], 1.6, 'triangle', 0.03);
    audio.step += 1;
  }, 620);
}

export function stopMusic(audio) {
  if (audio.musicTimer) {
    window.clearInterval(audio.musicTimer);
    audio.musicTimer = null;
  }
}
