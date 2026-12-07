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
 * Curated instant fallback dictionary for common words/phrases in Chinese, Korean & Japanese
 * so single-word choices like "Room key" or "Card" NEVER stall or fall back to English!
 */
const BUILTIN_FALLBACK_TRANSLATIONS: Record<string, Record<string, string>> = {
  'zh-CN': {
    hello: '你好', 'thank you': '谢谢', yes: '是', no: '不是', water: '水', coffee: '咖啡',
    tea: '茶', milk: '牛奶', rice: '米饭', bread: '面包', fruit: '水果', sweet: '甜',
    'good morning': '早上好', 'good evening': '晚上好', 'excuse me': '不好意思', please: '请',
    sorry: '对不起', welcome: '欢迎', help: '帮助', 'how are you': '你好吗？', 'how are you?': '你好吗？',
    'nice to meet you': '很高兴认识你', 'see you soon': '回头见', 'see you tomorrow': '明天见',
    'room key': '房卡 / 房间钥匙', card: '银行卡 / 卡片', key: '钥匙', hotel: '酒店',
    breakfast: '早餐', view: '风景', 'check in': '办理入住', price: '价格', bag: '包', gift: '礼物',
    'how much': '多少钱', 'how much is this?': '这个多少钱？', 'too expensive': '太贵了',
    left: '左', right: '右', here: '这里', near: '附近', 'go straight': '直走', 'turn right': '右转',
    train: '火车', ticket: '票', airport: '机场', taxi: '出租车', 'one ticket': '一张票', 'next stop': '下一站',
    happy: '开心', calm: '平静', excited: '兴奋', tired: '累', 'feel great': '感觉很棒', 'very proud': '非常自豪',
    'this dish is great': '这道菜很棒', 'very delicious': '非常美味', 'not spicy': '不要辣',
    music: '音乐', book: '书', movie: '电影', travel: '旅行', work: '工作', study: '学习', idea: '想法', goal: '目标',
    health: '健康', sleep: '睡觉', doctor: '医生', rest: '休息', house: '房子', room: '房间', table: '桌子', window: '窗户',
    sun: '太阳', rain: '雨', wind: '风', cold: '冷', today: '今天', tomorrow: '明天', morning: '早上', night: '晚上',
    one: '一', two: '二', three: '三', four: '四', five: '五', ten: '十', white: '白色', green: '绿色', gold: '金色', black: '黑色',
    mother: '妈妈', father: '爸爸', sister: '姐妹', brother: '兄弟', friend: '朋友', name: '名字', country: '国家', language: '语言',
    'hot coffee': '热咖啡', 'cold water': '冷水', 'i like this': '我喜欢这个', 'water, please': '请给我水',
    'no problem': '没问题', 'with pleasure': '乐意效劳', 'great idea': '好主意', 'keep going': '继续加油',
    journey: '旅程', flame: '火花', success: '成功', world: '世界', goodbye: '再见',
    'ready for the next section': '准备好进入下一阶段',
    'step by step': '一步一步来',
    'never give up': '永不放弃',
    'well done': '做得好',
    'practice every day': '每天练习',
    'one coffee, please': '请给我一杯咖啡',
    'the menu, please': '请给我菜单',
    'the bill, please': '请买单',
    'this is delicious': '这个很好吃',
    'pay by card': '刷卡支付',
    'where is the hotel?': '酒店在哪里？',
    'i have a reservation': '我有预订',
    'what do you recommend?': '你推荐什么？',
  },
  ko: {
    hello: '안녕하세요', 'thank you': '감사합니다', yes: '네', no: '아니요', water: '물', coffee: '커피',
    'room key': '방 열쇠', card: '카드', key: '열쇠', hotel: '호텔', breakfast: '아침 식사', price: '가격',
    bag: '가방', gift: '선물', 'very proud': '매우 자랑스러워요', 'this dish is great': '이 요리 정말 맛있어요',
    'good morning': '좋은 아침', 'excuse me': '실례합니다', please: '부탁합니다', goodbye: '안녕히 가세요',
    train: '기차', ticket: '표', airport: '공항', taxi: '택시', happy: '행복해요', music: '음악', book: '책',
  },
  ja: {
    hello: 'こんにちは', 'thank you': 'ありがとう', yes: 'はい', no: 'いいえ', water: '水', coffee: 'コーヒー',
    'room key': '部屋の鍵', card: 'カード', key: '鍵', hotel: 'ホテル', breakfast: '朝食', price: '価格',
    bag: 'バッグ', gift: 'プレゼント', 'very proud': 'とても誇らしい', 'this dish is great': 'この料理は最高です',
    'good morning': 'おはようございます', 'excuse me': 'すみません', please: 'お願いします', goodbye: 'さようなら',
  },
};

/**
 * Translates a single word or sentence via Google Translate proxy (/api/translate)
 * with retry + instant builtin fallback for common vocabulary!
 */
export async function translateViaGoogle(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<{ translatedText: string; romanization: string }> {
  const clean = text.trim();
  if (!clean) return { translatedText: '', romanization: '' };

  if (sourceLang.toLowerCase() === targetLang.toLowerCase()) {
    return { translatedText: clean, romanization: '' };
  }

  const key = `${sourceLang}|${targetLang}|${clean}`;
  const cached = clientTranslateCache.get(key);
  if (cached) return cached;

  // Instant reliable check in curated dictionary when translating English seeds to CJK
  if (sourceLang === 'en') {
    const builtin = BUILTIN_FALLBACK_TRANSLATIONS[targetLang]?.[clean.toLowerCase()];
    if (builtin) {
      const res = { translatedText: builtin, romanization: '' };
      clientTranslateCache.set(key, res);
      return res;
    }
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const resp = await fetch(
        `/api/translate?sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(
          targetLang
        )}&q=${encodeURIComponent(clean)}`
      );
      if (!resp.ok) throw new Error(`Translate HTTP ${resp.status}`);
      const data = (await resp.json()) as { translatedText?: string; romanization?: string };
      const translated = (data.translatedText || '').trim();
      if (translated) {
        const result = {
          translatedText: translated,
          romanization: data.romanization || '',
        };
        clientTranslateCache.set(key, result);
        return result;
      }
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 180));
      }
    }
  }

  return { translatedText: clean, romanization: '' };
}

/**
 * Batch-translates multiple short strings reliably in a single API call separated by ` ||| `
 * so Vercel/Google Translate NEVER drops individual multiple-choice answers!
 */
export async function translateBatchViaGoogle(
  texts: string[],
  sourceLang: string,
  targetLang: string
): Promise<string[]> {
  if (texts.length === 0) return [];
  if (sourceLang.toLowerCase() === targetLang.toLowerCase()) return texts;

  const results = new Array<string>(texts.length);
  const missingIndices: number[] = [];

  texts.forEach((txt, i) => {
    const clean = txt.trim();
    const key = `${sourceLang}|${targetLang}|${clean}`;
    const cached = clientTranslateCache.get(key);
    if (cached) {
      results[i] = cached.translatedText;
      return;
    }
    if (sourceLang === 'en') {
      const builtin = BUILTIN_FALLBACK_TRANSLATIONS[targetLang]?.[clean.toLowerCase()];
      if (builtin) {
        clientTranslateCache.set(key, { translatedText: builtin, romanization: '' });
        results[i] = builtin;
        return;
      }
    }
    missingIndices.push(i);
  });

  if (missingIndices.length === 0) return results;

  // Batch via newline separator (Google Translate preserves newlines faithfully)
  const joined = missingIndices.map((i) => texts[i].trim()).join('\n');
  try {
    const resp = await fetch(
      `/api/translate?sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(
        targetLang
      )}&q=${encodeURIComponent(joined)}`
    );
    if (resp.ok) {
      const data = (await resp.json()) as { translatedText?: string };
      const lines = (data.translatedText || '').split(/\r?\n/).map((s) => s.trim());
      if (lines.length === missingIndices.length) {
        missingIndices.forEach((origIdx, k) => {
          const val = lines[k] || texts[origIdx];
          results[origIdx] = val;
          clientTranslateCache.set(
            `${sourceLang}|${targetLang}|${texts[origIdx].trim()}`,
            { translatedText: val, romanization: '' }
          );
        });
        return results;
      }
    }
  } catch {
    // fall back to sequential safe individual translation
  }

  // Safe sequential fallback for any remaining items
  for (const origIdx of missingIndices) {
    const single = await translateViaGoogle(texts[origIdx], sourceLang, targetLang);
    results[origIdx] = single.translatedText;
  }
  return results;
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
