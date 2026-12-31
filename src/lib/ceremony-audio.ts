"use client";

/**
 * Zero-latency Web Audio API sound effects engine for the Hands Holding
 * Grand Launch Ribbon-Cutting Ceremony.
 *
 * Synthesizes realistic scissors snip, satin ribbon unfurl, golden sparkles,
 * and a warm ceremonial fanfare chord with zero external MP3 dependencies.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx || sharedCtx.state === "closed") {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Crisp twin-blade metallic golden scissors snip through taut satin ribbon.
 */
export function playScissorsSnip(startOffsetSec = 0) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + startOffsetSec;

    // 1. Fabric / satin shear burst (high-bandpass filtered noise)
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = createNoiseBuffer(ctx, 0.12);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2400, t0);
    bp.frequency.exponentialRampToValueAtTime(5200, t0 + 0.085);
    bp.Q.value = 2.2;

    const shearGain = ctx.createGain();
    shearGain.gain.setValueAtTime(0.001, t0);
    shearGain.gain.linearRampToValueAtTime(0.32, t0 + 0.015);
    shearGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.095);

    noiseSrc.connect(bp);
    bp.connect(shearGain);
    shearGain.connect(ctx.destination);
    noiseSrc.start(t0);
    noiseSrc.stop(t0 + 0.11);

    // 2. Twin steel blade metallic click partials
    const clickFreqs = [2780, 4160, 6120];
    clickFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, t0 + 0.025);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.86, t0 + 0.075);

      const g = ctx.createGain();
      const peak = idx === 0 ? 0.18 : 0.09;
      g.gain.setValueAtTime(0.0001, t0 + 0.022);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.028);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0 + 0.022);
      osc.stop(t0 + 0.09);
    });
  } catch {
    // Ignore audio errors on restricted devices
  }
}

/**
 * Soft satin unfurl swoosh + delicate gold sparkle chimes.
 */
export function playSilkUnfurl(startOffsetSec = 0) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + startOffsetSec;

    // Airy silk flutter swoosh
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = createNoiseBuffer(ctx, 0.45);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1450, t0);
    filter.frequency.exponentialRampToValueAtTime(380, t0 + 0.42);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.14, t0 + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);

    noiseSrc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noiseSrc.start(t0);
    noiseSrc.stop(t0 + 0.44);

    // Delicate gold dust glints
    const sparkles = [1975.5, 2637.0, 3135.9, 3951.1];
    sparkles.forEach((f, i) => {
      const start = t0 + i * 0.055;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.045, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  } catch {
    // Ignore audio errors
  }
}

/**
 * Regal celebratory champagne pop + shimmering ascending celesta harp + warm major-9th fanfare.
 */
export function playCelebrationFanfare(startOffsetSec = 0) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + startOffsetSec;

    // 1. Confetti cannon soft celebratory pop
    const popOsc = ctx.createOscillator();
    popOsc.type = "sine";
    popOsc.frequency.setValueAtTime(175, t0);
    popOsc.frequency.exponentialRampToValueAtTime(42, t0 + 0.11);

    const popGain = ctx.createGain();
    popGain.gain.setValueAtTime(0.001, t0);
    popGain.gain.linearRampToValueAtTime(0.24, t0 + 0.008);
    popGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.13);

    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(t0);
    popOsc.stop(t0 + 0.14);

    // 2. Ascending golden celesta / harp flourish (C5 -> E5 -> G5 -> B5 -> D6 -> G6)
    const arpeggio = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    arpeggio.forEach((freq, idx) => {
      const noteStart = t0 + 0.04 + idx * 0.075;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, noteStart);

      // Subtle bell shimmer harmonic
      const shimmer = ctx.createOscillator();
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(freq * 2, noteStart);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, noteStart);
      g.gain.linearRampToValueAtTime(0.085, noteStart + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.95);

      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, noteStart);
      sg.gain.linearRampToValueAtTime(0.03, noteStart + 0.015);
      sg.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.6);

      osc.connect(g);
      shimmer.connect(sg);
      g.connect(ctx.destination);
      sg.connect(ctx.destination);

      osc.start(noteStart);
      shimmer.start(noteStart);
      osc.stop(noteStart + 1.0);
      shimmer.stop(noteStart + 0.65);
    });

    // 3. Warm triumphant royal major-9th chord swell (C4, G4, D5, E5, B5)
    const chordStart = t0 + 0.34;
    const chordNotes = [261.63, 392.0, 587.33, 659.25, 987.77];
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1600, chordStart);
    lp.frequency.exponentialRampToValueAtTime(3600, chordStart + 0.55);
    lp.frequency.exponentialRampToValueAtTime(1200, chordStart + 2.4);

    const masterChordGain = ctx.createGain();
    masterChordGain.gain.setValueAtTime(0.0001, chordStart);
    masterChordGain.gain.linearRampToValueAtTime(0.16, chordStart + 0.28);
    masterChordGain.gain.exponentialRampToValueAtTime(0.0001, chordStart + 2.55);

    lp.connect(masterChordGain);
    masterChordGain.connect(ctx.destination);

    chordNotes.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, chordStart);
      osc.connect(lp);
      osc.start(chordStart);
      osc.stop(chordStart + 2.6);
    });
  } catch {
    // Ignore audio errors
  }
}

/**
 * Orchestrates the complete ribbon-cutting audio cue inside a single user gesture.
 */
export function playGrandLaunchCeremonyAudio() {
  playScissorsSnip(0.04);
  playSilkUnfurl(0.28);
  playCelebrationFanfare(0.5);
}
