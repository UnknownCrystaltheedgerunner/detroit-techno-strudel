export interface AudioBands {
  sub: number;
  mid: number;
  high: number;
  energy: number;
  active: boolean;
}

export interface XyModReadout {
  cutoffHz: number;
  resonance: number;
  dubMix: number;
}

interface MasterBus {
  context: AudioContext;
  input: GainNode;
  filterA: BiquadFilterNode;
  filterB: BiquadFilterNode;
  dryGain: GainNode;
  dubSend: GainNode;
  dubDelay: DelayNode;
  dubTone: BiquadFilterNode;
  dubFeedback: GainNode;
  dubReturn: GainNode;
  postFxMix: GainNode;
  cleanPathGain: GainNode;
  gluePathGain: GainNode;
  glueCompressor: DynamicsCompressorNode;
  glueSaturator: WaveShaperNode;
  glueMakeup: GainNode;
  analyser: AnalyserNode;
  bins: Uint8Array<ArrayBuffer>;
}

interface RecorderSession {
  processor: ScriptProcessorNode;
  silentSink: GainNode;
  leftChunks: Float32Array[];
  rightChunks: Float32Array[];
  sampleRate: number;
  totalFrames: number;
}

const DEFAULT_CUTOFF_HZ = 20000;
const MIN_CUTOFF_HZ = 95;
const MAX_CUTOFF_HZ = 18000;

let isInstalled = false;
let currentBpm = 136;
let clubGlueEnabled = false;
let recordingArmed = false;
let activeRecorder: RecorderSession | null = null;
let masterBus: MasterBus | null = null;
let lastMod: { active: boolean; x: number; y: number } = { active: false, x: 1, y: 0 };

const smoothedBands: AudioBands = {
  sub: 0,
  mid: 0,
  high: 0,
  energy: 0,
  active: false,
};

const internalNodes = new WeakSet<AudioNode>();
const busesByContext = new WeakMap<AudioContext, MasterBus>();
const trackedContexts = new Set<AudioContext>();

// Minimal 1-sample silent WAV data URI for unlocking iOS Safari / WeChat hardware silent switch
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let silentAudioEl: HTMLAudioElement | null = null;
let mobileBridgeListenersAttached = false;
let strudelMousedownPrimed = false;

function trackContext(ctx: AudioContext) {
  trackedContexts.add(ctx);
}

function playSilentBufferOnContext(ctx: AudioContext) {
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    internalNodes.add(source);
    const globalRef = globalThis as typeof globalThis & {
      __detroitOrigAudioConnect?: (
        this: AudioNode,
        destination: AudioNode,
        outputIndex?: number,
        inputIndex?: number,
      ) => AudioNode;
    };
    const rawConnect = globalRef.__detroitOrigAudioConnect ?? AudioNode.prototype.connect;
    rawConnect.call(source, ctx.destination);
    source.start(0);
  } catch {
    // Ignore if context is closed or restricted
  }
}

export function unlockMobileAudio(): void {
  if (typeof window === 'undefined') return;

  // 1. iOS 17+ Safari AudioSession API: route WebAudio through media playback even when silent switch is ON
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore unsupported browsers
  }

  // 2. HTML5 <audio> unlock for iOS 15/16 Safari & WeChat WebView silent-switch bypass
  try {
    if (typeof document !== 'undefined' && !/jsdom/i.test(navigator?.userAgent ?? '')) {
      if (!silentAudioEl) {
        silentAudioEl = document.createElement('audio');
        silentAudioEl.src = SILENT_WAV_DATA_URI;
        silentAudioEl.setAttribute('playsinline', '');
        silentAudioEl.preload = 'auto';
      }
      const playPromise = silentAudioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => undefined);
      }
    }
  } catch {
    // Ignore autoplay errors
  }

  // 3. Prime Strudel's mousedown-only initAudioOnFirstClick() on touch devices
  if (!strudelMousedownPrimed && typeof document !== 'undefined' && typeof MouseEvent !== 'undefined') {
    strudelMousedownPrimed = true;
    try {
      document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    } catch {
      // Ignore synthetic dispatch errors
    }
  }

  // 4. Synchronously resume EVERY tracked AudioContext (works around Strudel's `!a instanceof OfflineAudioContext` bug!)
  if (masterBus) {
    trackedContexts.add(masterBus.context);
  }
  trackedContexts.forEach((ctx) => {
    try {
      if (ctx.state === 'closed') {
        trackedContexts.delete(ctx);
        return;
      }
      if (ctx.state !== 'running') {
        void ctx.resume();
      }
      playSilentBufferOnContext(ctx);
    } catch {
      // Ignore resume errors
    }
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function computeXyParameters(x: number, y: number, active: boolean): XyModReadout {
  if (!active) {
    return {
      cutoffHz: DEFAULT_CUTOFF_HZ,
      resonance: 0.707,
      dubMix: 0,
    };
  }

  const nx = clamp(x, 0, 1);
  const ny = clamp(y, 0, 1);
  // Logarithmic 24dB/oct sweep: 95Hz (deep underwater sub) -> 18kHz (wide open)
  const cutoffHz = MIN_CUTOFF_HZ * Math.pow(MAX_CUTOFF_HZ / MIN_CUTOFF_HZ, nx);
  // Musical 303/DJ resonance peak across the sweep, relaxing at wide-open right edge
  const resonance = 0.9 + Math.sin(nx * Math.PI) * 6.8 + (1 - nx) * 2.0;
  const dubMix = ny * 0.92;

  return {
    cutoffHz: Math.round(cutoffHz),
    resonance,
    dubMix,
  };
}

function getDottedEighthSeconds(bpm: number): number {
  const safeBpm = clamp(Number.isFinite(bpm) && bpm > 0 ? bpm : 136, 70, 200);
  return clamp((60 / safeBpm) * 0.75, 0.12, 0.95);
}

function applyModToBus(bus: MasterBus) {
  const now = bus.context.currentTime;
  const params = computeXyParameters(lastMod.x, lastMod.y, lastMod.active);
  const tau = lastMod.active ? 0.018 : 0.14;
  const ny = clamp(lastMod.y, 0, 1);

  // Two cascaded lowpass filters = steep 24dB/oct club DJ / Roland ladder feel
  bus.filterA.frequency.setTargetAtTime(params.cutoffHz, now, tau);
  bus.filterB.frequency.setTargetAtTime(params.cutoffHz, now, tau);
  bus.filterA.Q.setTargetAtTime(params.resonance, now, tau);
  bus.filterB.Q.setTargetAtTime(lastMod.active ? 0.707 + params.resonance * 0.35 : 0.707, now, tau);

  // Gently pull dry back slightly at high Y so the dub wash feels immersive & huge
  const dryLevel = lastMod.active ? 1 - ny * 0.28 : 1;
  bus.dryGain.gain.setTargetAtTime(dryLevel, now, tau);

  bus.dubSend.gain.setTargetAtTime(params.dubMix, now, tau);
  bus.dubFeedback.gain.setTargetAtTime(lastMod.active ? 0.34 + ny * 0.42 : 0.42, now, 0.06);
  bus.dubDelay.delayTime.setTargetAtTime(getDottedEighthSeconds(currentBpm), now, 0.05);
}

function createWarmSaturationCurve(drive = 1.4): Float32Array<ArrayBuffer> {
  const n = 512;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  const norm = Math.tanh(drive);
  for (let i = 0; i < n; i += 1) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(x * drive) / norm;
  }
  return curve;
}

function applyGlueStateToBus(bus: MasterBus) {
  const now = bus.context.currentTime;
  bus.cleanPathGain.gain.setTargetAtTime(clubGlueEnabled ? 0 : 1, now, 0.03);
  bus.gluePathGain.gain.setTargetAtTime(clubGlueEnabled ? 1 : 0, now, 0.03);
}

function createMasterBus(
  context: AudioContext,
  rawConnect: (
    this: AudioNode,
    destination: AudioNode,
    outputIndex?: number,
    inputIndex?: number,
  ) => AudioNode,
): MasterBus {
  const input = context.createGain();
  const filterA = context.createBiquadFilter();
  filterA.type = 'lowpass';
  filterA.frequency.value = DEFAULT_CUTOFF_HZ;
  filterA.Q.value = 0.707;

  const filterB = context.createBiquadFilter();
  filterB.type = 'lowpass';
  filterB.frequency.value = DEFAULT_CUTOFF_HZ;
  filterB.Q.value = 0.707;

  const dryGain = context.createGain();
  dryGain.gain.value = 1;

  const dubSend = context.createGain();
  dubSend.gain.value = 0;

  const dubDelay = context.createDelay(1.5);
  dubDelay.delayTime.value = getDottedEighthSeconds(currentBpm);

  const dubTone = context.createBiquadFilter();
  dubTone.type = 'bandpass';
  dubTone.frequency.value = 1350;
  dubTone.Q.value = 0.6;

  const dubFeedback = context.createGain();
  dubFeedback.gain.value = 0.42;

  const dubReturn = context.createGain();
  dubReturn.gain.value = 1.15;

  const postFxMix = context.createGain();
  postFxMix.gain.value = 1;

  const cleanPathGain = context.createGain();
  cleanPathGain.gain.value = clubGlueEnabled ? 0 : 1;

  const gluePathGain = context.createGain();
  gluePathGain.gain.value = clubGlueEnabled ? 1 : 0;

  // Club Mastering Bus Glue (inspired by Berlin -9.8 dBFS / 9.8 dB crest reference)
  const glueCompressor = context.createDynamicsCompressor();
  glueCompressor.threshold.value = -15;
  glueCompressor.knee.value = 10;
  glueCompressor.ratio.value = 4.5;
  glueCompressor.attack.value = 0.006;
  glueCompressor.release.value = 0.13;

  const glueSaturator = context.createWaveShaper();
  glueSaturator.curve = createWarmSaturationCurve(1.45);
  glueSaturator.oversample = '2x';

  const glueMakeup = context.createGain();
  glueMakeup.gain.value = 1.14;

  const analyser = context.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.65;

  [
    input,
    filterA,
    filterB,
    dryGain,
    dubSend,
    dubDelay,
    dubTone,
    dubFeedback,
    dubReturn,
    postFxMix,
    cleanPathGain,
    gluePathGain,
    glueCompressor,
    glueSaturator,
    glueMakeup,
    analyser,
  ].forEach((node) => {
    internalNodes.add(node);
  });

  rawConnect.call(input, filterA);
  rawConnect.call(filterA, filterB);

  rawConnect.call(filterB, dryGain);
  rawConnect.call(dryGain, postFxMix);

  rawConnect.call(filterB, dubSend);
  rawConnect.call(dubSend, dubDelay);
  rawConnect.call(dubDelay, dubTone);
  rawConnect.call(dubTone, dubFeedback);
  rawConnect.call(dubFeedback, dubDelay);
  rawConnect.call(dubTone, dubReturn);
  rawConnect.call(dubReturn, postFxMix);

  // Clean transparent path
  rawConnect.call(postFxMix, cleanPathGain);
  rawConnect.call(cleanPathGain, analyser);

  // Optional Club Glue Mastering path (activated by Berlin Rave 140 plugin)
  rawConnect.call(postFxMix, glueCompressor);
  rawConnect.call(glueCompressor, glueSaturator);
  rawConnect.call(glueSaturator, glueMakeup);
  rawConnect.call(glueMakeup, gluePathGain);
  rawConnect.call(gluePathGain, analyser);

  rawConnect.call(analyser, context.destination);

  const bus: MasterBus = {
    context,
    input,
    filterA,
    filterB,
    dryGain,
    dubSend,
    dubDelay,
    dubTone,
    dubFeedback,
    dubReturn,
    postFxMix,
    cleanPathGain,
    gluePathGain,
    glueCompressor,
    glueSaturator,
    glueMakeup,
    analyser,
    bins: new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount)),
  };

  busesByContext.set(context, bus);
  applyModToBus(bus);
  applyGlueStateToBus(bus);
  if (recordingArmed && !activeRecorder) {
    attachRecorderToBus(bus, rawConnect);
  }
  return bus;
}

function attachRecorderToBus(
  bus: MasterBus,
  rawConnect: (
    this: AudioNode,
    destination: AudioNode,
    outputIndex?: number,
    inputIndex?: number,
  ) => AudioNode,
) {
  const { context, analyser } = bus;
  if (typeof context.createScriptProcessor !== 'function') {
    return;
  }
  const processor = context.createScriptProcessor(4096, 2, 2);
  const silentSink = context.createGain();
  silentSink.gain.value = 0;

  internalNodes.add(processor);
  internalNodes.add(silentSink);

  const session: RecorderSession = {
    processor,
    silentSink,
    leftChunks: [],
    rightChunks: [],
    sampleRate: context.sampleRate || 44100,
    totalFrames: 0,
  };

  processor.onaudioprocess = (event: AudioProcessingEvent) => {
    if (activeRecorder !== session) return;
    const inputBuffer = event.inputBuffer;
    const left = new Float32Array(inputBuffer.getChannelData(0));
    const right =
      inputBuffer.numberOfChannels > 1
        ? new Float32Array(inputBuffer.getChannelData(1))
        : new Float32Array(left);
    session.leftChunks.push(left);
    session.rightChunks.push(right);
    session.totalFrames += left.length;
  };

  rawConnect.call(analyser, processor);
  rawConnect.call(processor, silentSink);
  rawConnect.call(silentSink, context.destination);
  activeRecorder = session;
}

export function encodeStereoWav(
  leftChunks: readonly Float32Array[],
  rightChunks: readonly Float32Array[],
  sampleRate = 44100,
): ArrayBuffer {
  const totalFrames = leftChunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const numChannels = 2;
  const bytesPerSample = 2;
  const dataSize = totalFrames * numChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);

  let writeOffset = 44;
  for (let c = 0; c < leftChunks.length; c += 1) {
    const left = leftChunks[c];
    const right = rightChunks[c] ?? left;
    for (let i = 0; i < left.length; i += 1) {
      const l = clamp(left[i], -1, 1);
      const r = clamp(right[i], -1, 1);
      view.setInt16(writeOffset, l < 0 ? Math.round(l * 32768) : Math.round(l * 32767), true);
      writeOffset += 2;
      view.setInt16(writeOffset, r < 0 ? Math.round(r * 32768) : Math.round(r * 32767), true);
      writeOffset += 2;
    }
  }

  return buffer;
}

export function startAudioRecording(): void {
  recordingArmed = true;
  if (activeRecorder) {
    return;
  }
  if (masterBus) {
    const globalRef = globalThis as typeof globalThis & {
      __detroitOrigAudioConnect?: (
        this: AudioNode,
        destination: AudioNode,
        outputIndex?: number,
        inputIndex?: number,
      ) => AudioNode;
    };
    const rawConnect =
      globalRef.__detroitOrigAudioConnect ??
      (AudioNode.prototype.connect as unknown as (
        this: AudioNode,
        destination: AudioNode,
        outputIndex?: number,
        inputIndex?: number,
      ) => AudioNode);
    attachRecorderToBus(masterBus, rawConnect);
  }
}

export function stopAudioRecording(): { blob: Blob; durationSeconds: number } | null {
  recordingArmed = false;
  const session = activeRecorder;
  activeRecorder = null;

  if (!session) {
    return null;
  }

  try {
    session.processor.onaudioprocess = null;
    session.processor.disconnect();
    session.silentSink.disconnect();
  } catch {
    // Ignore disconnect errors on torn-down contexts
  }

  if (session.totalFrames === 0) {
    return null;
  }

  const wavBuffer = encodeStereoWav(session.leftChunks, session.rightChunks, session.sampleRate);
  return {
    blob: new Blob([wavBuffer], { type: 'audio/wav' }),
    durationSeconds: session.totalFrames / session.sampleRate,
  };
}

export function isAudioRecording(): boolean {
  return recordingArmed || activeRecorder !== null;
}

export function downloadAudioBlob(blob: Blob, filename: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return;
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename.endsWith('.wav') ? filename : `${filename}.wav`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function isRealtimeAudioContext(ctx: BaseAudioContext): ctx is AudioContext {
  if (typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext) {
    return false;
  }
  return typeof AudioContext !== 'undefined' ? ctx instanceof AudioContext : true;
}

export function installStrudelAudioBridge(): void {
  if (isInstalled || typeof window === 'undefined' || typeof AudioNode === 'undefined') {
    return;
  }

  // Patch AudioContext constructor so we track Strudel's AudioContext the instant it is created
  const win = window as typeof window & {
    webkitAudioContext?: typeof AudioContext;
    __detroitOrigAudioContext?: typeof AudioContext;
  };
  const NativeAudioContext = win.__detroitOrigAudioContext ?? win.AudioContext ?? win.webkitAudioContext;
  if (NativeAudioContext && !win.__detroitOrigAudioContext) {
    win.__detroitOrigAudioContext = NativeAudioContext;
    const TrackedAudioContext = function (this: AudioContext, options?: AudioContextOptions) {
      const instance = new NativeAudioContext(options);
      trackContext(instance);
      return instance;
    } as unknown as typeof AudioContext;
    TrackedAudioContext.prototype = NativeAudioContext.prototype;
    Object.setPrototypeOf(TrackedAudioContext, NativeAudioContext);
    try {
      win.AudioContext = TrackedAudioContext;
      if (win.webkitAudioContext) {
        win.webkitAudioContext = TrackedAudioContext;
      }
    } catch {
      // Some environments freeze window.AudioContext; connect() hook below still tracks it
    }
  }

  const globalRef = globalThis as typeof globalThis & {
    __detroitOrigAudioConnect?: typeof AudioNode.prototype.connect;
  };
  const originalConnect = (globalRef.__detroitOrigAudioConnect ??
    AudioNode.prototype.connect) as unknown as (
    this: AudioNode,
    destination: AudioNode | AudioParam,
    outputIndex?: number,
    inputIndex?: number,
  ) => AudioNode | void;
  globalRef.__detroitOrigAudioConnect = originalConnect as typeof AudioNode.prototype.connect;

  const rawNodeConnect = originalConnect as (
    this: AudioNode,
    destination: AudioNode,
    outputIndex?: number,
    inputIndex?: number,
  ) => AudioNode;

  AudioNode.prototype.connect = function patchedConnect(
    this: AudioNode,
    destination: AudioNode | AudioParam,
    outputIndex?: number,
    inputIndex?: number,
  ) {
    if (this.context && isRealtimeAudioContext(this.context)) {
      trackContext(this.context);
      if (this.context.state === 'suspended') {
        void this.context.resume().catch(() => undefined);
      }
    }

    if (
      destination &&
      typeof AudioNode !== 'undefined' &&
      destination instanceof AudioNode &&
      this.context &&
      isRealtimeAudioContext(this.context) &&
      destination === this.context.destination &&
      !internalNodes.has(this)
    ) {
      let bus = busesByContext.get(this.context);
      if (!bus) {
        bus = createMasterBus(this.context, rawNodeConnect);
      }
      masterBus = bus;

      return rawNodeConnect.call(this, bus.input, outputIndex, inputIndex);
    }

    return originalConnect.apply(this, arguments as unknown as [AudioNode, number?, number?]);
  } as typeof AudioNode.prototype.connect;

  // Unlock mobile audio on touchstart / touchend / pointerdown / click
  if (!mobileBridgeListenersAttached && typeof document !== 'undefined') {
    mobileBridgeListenersAttached = true;
    const handleGesture = () => unlockMobileAudio();
    document.addEventListener('touchstart', handleGesture, { passive: true, capture: true });
    document.addEventListener('touchend', handleGesture, { passive: true, capture: true });
    document.addEventListener('pointerdown', handleGesture, { passive: true, capture: true });
  }

  isInstalled = true;
}

export function setAudioBpm(bpm: number): void {
  currentBpm = bpm;
  if (masterBus) {
    masterBus.dubDelay.delayTime.setTargetAtTime(getDottedEighthSeconds(bpm), masterBus.context.currentTime, 0.06);
  }
}

export function setClubGlueEnabled(enabled: boolean): void {
  clubGlueEnabled = enabled;
  if (masterBus) {
    applyGlueStateToBus(masterBus);
  }
}

export function setXyModulation(x: number, y: number, active: boolean): XyModReadout {
  lastMod = { active, x: clamp(x, 0, 1), y: clamp(y, 0, 1) };
  if (masterBus) {
    applyModToBus(masterBus);
  }
  return computeXyParameters(lastMod.x, lastMod.y, lastMod.active);
}

export function resetXyModulation(): XyModReadout {
  return setXyModulation(1, 0, false);
}

function averageRange(bins: Uint8Array, start: number, end: number): number {
  const safeStart = clamp(start, 0, bins.length - 1);
  const safeEnd = clamp(end, safeStart + 1, bins.length);
  let sum = 0;
  for (let i = safeStart; i < safeEnd; i += 1) {
    sum += bins[i];
  }
  return sum / ((safeEnd - safeStart) * 255);
}

export function sampleAudioBands(): AudioBands {
  if (!masterBus) {
    smoothedBands.sub *= 0.85;
    smoothedBands.mid *= 0.85;
    smoothedBands.high *= 0.85;
    smoothedBands.energy *= 0.85;
    smoothedBands.active = false;
    return smoothedBands;
  }

  const { analyser, bins, context } = masterBus;
  analyser.getByteFrequencyData(bins);

  const sampleRate = context.sampleRate || 44100;
  const binHz = sampleRate / analyser.fftSize;
  const subEnd = Math.max(2, Math.round(180 / binHz));
  const midStart = Math.max(2, Math.round(220 / binHz));
  const midEnd = Math.max(midStart + 2, Math.round(2400 / binHz));
  const highStart = Math.max(midEnd + 1, Math.round(3800 / binHz));
  const highEnd = Math.min(bins.length, Math.round(14000 / binHz));

  const rawSub = Math.min(1, averageRange(bins, 0, subEnd) * 1.35);
  const rawMid = Math.min(1, averageRange(bins, midStart, midEnd) * 1.45);
  const rawHigh = Math.min(1, averageRange(bins, highStart, highEnd) * 1.65);
  const rawEnergy = Math.min(1, rawSub * 0.52 + rawMid * 0.34 + rawHigh * 0.14);

  const smooth = (prev: number, next: number) => (next > prev ? prev * 0.35 + next * 0.65 : prev * 0.82 + next * 0.18);

  smoothedBands.sub = smooth(smoothedBands.sub, rawSub);
  smoothedBands.mid = smooth(smoothedBands.mid, rawMid);
  smoothedBands.high = smooth(smoothedBands.high, rawHigh);
  smoothedBands.energy = smooth(smoothedBands.energy, rawEnergy);
  smoothedBands.active = smoothedBands.energy > 0.015;

  return smoothedBands;
}
