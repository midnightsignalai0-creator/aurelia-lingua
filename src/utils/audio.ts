/**
 * Authentic Native Google Translate TTS + Live Word/Sentence Translation + Web Audio Chimes + Speech Recognition
 */

let audioCtx: AudioContext | null = null;
let currentAudioEl: HTMLAudioElement | null = null;
const audioBlobUrlCache = new Map<string, string>();
const clientTranslateCache = new Map<string, { translatedText: string; romanization: string }>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
  delay = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTileClick(enabled = true) {
  if (!enabled) return;
  playTone(540, 0.07, 'triangle', 0.04, 0);
}

export function playCorrectChime(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0.25, 'sine', 0.06, 0);
  playTone(659.25, 0.28, 'sine', 0.06, 0.06);
  playTone(783.99, 0.34, 'triangle', 0.05, 0.12);
  playTone(1046.5, 0.42, 'sine', 0.06, 0.18);
}

export function playWrongChime(enabled = true) {
  if (!enabled) return;
  playTone(255, 0.2, 'triangle', 0.06, 0);
  playTone(208, 0.3, 'triangle', 0.05, 0.11);
}

export function playLessonFanfare(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.5, idx === notes.length - 1 ? 'triangle' : 'sine', 0.065, idx * 0.085);
  });
}

export function playFlameIgniteSound(enabled = true) {
  if (!enabled) return;
  playTone(392, 0.28, 'sine', 0.06, 0);
  playTone(587.33, 0.32, 'triangle', 0.06, 0.08);
  playTone(880, 0.45, 'sine', 0.07, 0.16);
}

/**
 * Plays 100% AUTHENTIC NATIVE ACCENT audio using our Google Translate TTS proxy (/api/tts).
 * Always uses the target language's native accent (e.g., ja for Japanese, ko for Korean, fr for French).
 */
export async function speakNativePhrase(
  text: string,
  ttsCode: string,
  slow = false,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  if (typeof window === 'undefined' || !text.trim()) {
    onEnd?.();
    return;
  }

  // Stop any currently playing audio cleanly
  if (currentAudioEl) {
    try {
      currentAudioEl.pause();
      currentAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudioEl = null;
  }

  const cleanText = text.trim();
  const cacheKey = `${ttsCode}|${slow ? '1' : '0'}|${cleanText}`;

  onStart?.();

  try {
    let blobUrl = audioBlobUrlCache.get(cacheKey);
    if (!blobUrl) {
      const url = `/api/tts?tl=${encodeURIComponent(ttsCode)}&slow=${slow ? '1' : '0'}&q=${encodeURIComponent(
        cleanText
      )}`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`TTS HTTP ${resp.status}`);
      const blob = await resp.blob();
      blobUrl = URL.createObjectURL(blob);
      audioBlobUrlCache.set(cacheKey, blobUrl);
    }

    const audio = new Audio(blobUrl);
    // When slow mode is requested, combine Google TTS slow stream with clear pitch-preserved 0.62x speed
    // so learners can distinctly hear every single syllable!
    if (slow) {
      audio.playbackRate = 0.62;
      (audio as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean }).preservesPitch = true;
      (audio as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
    } else {
      audio.playbackRate = 0.96;
    }
    currentAudioEl = audio;

    await new Promise<void>((resolve) => {
      let finished = false;
      const done = () => {
        if (!finished) {
          finished = true;
          onEnd?.();
          resolve();
        }
      };
      audio.onended = done;
      audio.onerror = done;
      audio.play().catch(done);
      setTimeout(done, Math.max(5500, cleanText.length * (slow ? 380 : 220)));
    });
  } catch {
    // Fallback ONLY if the local OS actually has an exact matching native voice
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices();
        const prefix = ttsCode.split('-')[0].toLowerCase();
        const nativeVoice = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
        if (nativeVoice) {
          const u = new SpeechSynthesisUtterance(cleanText);
          u.voice = nativeVoice;
          u.lang = nativeVoice.lang;
          u.rate = slow ? 0.65 : 0.96;
          u.onend = () => onEnd?.();
          u.onerror = () => onEnd?.();
          window.speechSynthesis.speak(u);
          return;
        }
      } catch {
        // ignore
      }
    }
    onEnd?.();
  }
}

/**
 * Translates any word or sentence via Google Translate proxy (/api/translate)
 * from source language (ttsCode) into the learner's native language (uiLang).
 */
export async function translateViaGoogle(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<{ translatedText: string; romanization: string }> {
  const clean = text.trim();
  if (!clean) return { translatedText: '', romanization: '' };

  const key = `${sourceLang}|${targetLang}|${clean}`;
  const cached = clientTranslateCache.get(key);
  if (cached) return cached;

  try {
    const resp = await fetch(
      `/api/translate?sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(
        targetLang
      )}&q=${encodeURIComponent(clean)}`
    );
    if (!resp.ok) throw new Error(`Translate HTTP ${resp.status}`);
    const data = (await resp.json()) as { translatedText?: string; romanization?: string };
    const result = {
      translatedText: data.translatedText || clean,
      romanization: data.romanization || '',
    };
    clientTranslateCache.set(key, result);
    return result;
  } catch {
    return { translatedText: clean, romanization: '' };
  }
}

/**
 * Speech Recognition wrapper for Speak-After-Me mode
 */
interface SpeechRecognitionEventLike {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string; confidence: number };
  }>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function createSpeechRecognizer(
  bcp47: string,
  callbacks: {
    onInterim: (text: string) => void;
    onFinal: (text: string) => void;
    onError: (err: string) => void;
    onEnd: () => void;
  }
): { start: () => void; stop: () => void } | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = bcp47;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 3;

  let finalTranscript = '';

  rec.onresult = (event) => {
    let interim = '';
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) {
        finalTranscript += res[0].transcript;
      } else {
        interim += res[0].transcript;
      }
    }
    if (interim) callbacks.onInterim(interim);
    if (finalTranscript) callbacks.onFinal(finalTranscript.trim());
  };

  rec.onerror = (ev) => {
    callbacks.onError(ev.error || 'recognition-error');
  };

  rec.onend = () => {
    callbacks.onEnd();
  };

  return {
    start: () => {
      finalTranscript = '';
      rec.start();
    },
    stop: () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    },
  };
}

function normalizeSpeechText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?;:'"’‘()\-—_؟،。！？、\s]+/g, '')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function evaluatePronunciation(spoken: string, expected: string, romanization?: string): number {
  const s = normalizeSpeechText(spoken);
  const e = normalizeSpeechText(expected);
  if (!s || !e) return 0;

  const distTarget = levenshtein(s, e);
  const scoreTarget = Math.max(0, 1 - distTarget / Math.max(s.length, e.length));

  let scoreRoman = 0;
  if (romanization) {
    const r = normalizeSpeechText(romanization);
    if (r) {
      const distRom = levenshtein(s, r);
      scoreRoman = Math.max(0, 1 - distRom / Math.max(s.length, r.length));
    }
  }

  return Math.round(Math.max(scoreTarget, scoreRoman) * 100);
}
