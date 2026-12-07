import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Eraser,
  Eye,
  Snail,
  Volume2,
} from 'lucide-react';
import type { TraceCharacterItem, UILang } from '../types';
import { CountryFlag } from './icons/CountryFlag';
import { playCorrectChime, playWrongChime, speakNativePhrase } from '../utils/audio';
import { getLocalizedReadingGuide } from '../utils/pronunciationGuide';

interface CharacterTracerProps {
  traceChar: TraceCharacterItem;
  ttsCode: string;
  countryCode: string;
  langCode: string;
  uiLang: UILang;
  soundEnabled?: boolean;
  disabled?: boolean;
  onComplete: (coveragePct: number) => void;
}

const CANVAS_SIZE = 280;
const GLYPH_FONT =
  '700 176px "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", "Noto Sans Thai", "Plus Jakarta Sans", sans-serif';
const TOTAL_REPS = 3; // Rep 1: Full Dotted -> Rep 2: Light Ghost -> Rep 3: Freehand (No Guide!)

function tracerCopy(ui: UILang) {
  if (ui === 'th') {
    return {
      r1: '1: รอยประชัด',
      r2: '2: รอยประจาง',
      r3: '3: เขียนเอง',
      hear: 'เสียงอักษร',
      freehandBadge: 'เขียนเอง — ไม่มีรอยประ',
      coverage: 'ครบเส้น',
      precision: 'ตรงรูป',
      clear: 'ล้าง',
      peek: 'แอบดู 1 วิ',
      nextRep: (r: number) => `ผ่านรอบ ${r} → รอบ ${r + 1}`,
      finalCheck: 'ตรวจรอบสุดท้าย',
      rep2Banner: 'เยี่ยม! รอบ 2 รอยประจางลง — เขียนซ้ำอีกครั้ง',
      rep3Banner: 'เก่งมาก! รอบ 3 ไม่มีรอยประ — เขียนจากความจำ!',
      autoErasedStroke: 'เส้นออกนอกตัวอักษร ลบให้อัตโนมัติแล้ว — เขียนตามรูปอักษรใหม่นะ!',
      autoClearedAll: 'ลายเส้นไม่ตรงกับตัวอักษร ล้างให้อัตโนมัติแล้ว — ลองเขียนใหม่ช้าๆ ครับ',
      needMoreGuided: 'ยังลากตามรอยประไม่ครบเส้น — เขียนเพิ่มให้ครบแล้วกดตรวจนะ',
      needMoreFreehand: 'ยังวาดไม่ครบเส้น — เขียนให้เต็มกลางกรอบ (หรือกด "แอบดู 1 วิ")',
    };
  }
  if (ui === 'zh-CN') {
    return {
      r1: '1: 完整虚线',
      r2: '2: 浅色描红',
      r3: '3: 独立默写',
      hear: '听读音',
      freehandBadge: '默写模式 — 无虚线',
      coverage: '完整度',
      precision: '准确度',
      clear: '清除',
      peek: '偷看1秒',
      nextRep: (r: number) => `检查第 ${r} 遍 → 下一遍`,
      finalCheck: '检查最终默写',
      rep2Banner: '太棒了！第 2 遍虚线变浅 — 再写一遍',
      rep3Banner: '真厉害！第 3 遍无虚线 — 凭记忆写吧！',
      autoErasedStroke: '笔画偏离字形，已自动擦除 — 请沿字形重写！',
      autoClearedAll: '字形偏差较大，已自动清空 — 请重新认真描红！',
      needMoreGuided: '还未描完整 — 请补全虚线后再检查',
      needMoreFreehand: '笔画还不完整 — 请写在方框中央（或点“偷看1秒”）',
    };
  }
  if (ui === 'ko') {
    return {
      r1: '1: 진한 점선',
      r2: '2: 연한 점선',
      r3: '3: 직접 쓰기',
      hear: '소리 듣기',
      freehandBadge: '직접 쓰기 — 가이드 없음',
      coverage: '완성도',
      precision: '정확도',
      clear: '지우기',
      peek: '1초 보기',
      nextRep: (r: number) => `${r}회 확인 → 다음`,
      finalCheck: '최종 확인',
      rep2Banner: '좋아요! 2회는 연한 가이드로 써 보세요',
      rep3Banner: '훌륭해요! 3회는 가이드 없이 써 보세요!',
      autoErasedStroke: '글자에서 벗어난 획을 자동 삭제했어요 — 다시 써 보세요!',
      autoClearedAll: '글자 모양과 달라 자동 초기화했어요 — 다시 써 주세요',
      needMoreGuided: '점선을 조금 더 따라 그린 후 확인해 주세요',
      needMoreFreehand: '가운데에 글자를 조금 더 크게 써 보세요',
    };
  }
  if (ui === 'ja') {
    return {
      r1: '1: 点線ガイド',
      r2: '2: 薄いガイド',
      r3: '3: ガイドなし',
      hear: '発音を聞く',
      freehandBadge: 'フリーハンド',
      coverage: '完成度',
      precision: '正確さ',
      clear: '消す',
      peek: '1秒見る',
      nextRep: (r: number) => `${r}回目を確認 → 次へ`,
      finalCheck: '最終チェック',
      rep2Banner: '素晴らしい！2回目は薄いガイドです',
      rep3Banner: 'すごい！3回目はガイドなしで書こう！',
      autoErasedStroke: '文字から外れた線を自動消去しました — 書き直そう！',
      autoClearedAll: '形が大きくずれたため自動リセットしました',
      needMoreGuided: '点線をもう少しなぞってから確認してください',
      needMoreFreehand: '中央に大きく書いて確認してください',
    };
  }
  return {
    r1: '1: Full Guide',
    r2: '2: Ghost Guide',
    r3: '3: Freehand',
    hear: 'Sound',
    freehandBadge: 'Freehand — No Guide',
    coverage: 'Coverage',
    precision: 'Accuracy',
    clear: 'Clear',
    peek: 'Peek 1s',
    nextRep: (r: number) => `Check Rep ${r} → Next`,
    finalCheck: 'Check Final Freehand',
    rep2Banner: 'Great! Round 2 uses a lighter ghost guide!',
    rep3Banner: 'Awesome! Round 3 has NO guide — write from memory!',
    autoErasedStroke: 'Off-track stroke auto-erased — stay closer to the character!',
    autoClearedAll: 'Too far off the character — canvas auto-cleared, try again!',
    needMoreGuided: 'Trace a bit more along the dotted lines, then check again.',
    needMoreFreehand: 'Draw more of the character in the center (or tap Peek 1s).',
  };
}

function createGlyphMask(char: string, strokeWidth: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = CANVAS_SIZE;
  c.height = CANVAS_SIZE;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.font = GLYPH_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = '#000';
    ctx.fillStyle = '#000';
    ctx.strokeText(char, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 8);
    ctx.fillText(char, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 8);
  }
  return c;
}

export const CharacterTracer: React.FC<CharacterTracerProps> = ({
  traceChar,
  ttsCode,
  countryCode,
  langCode,
  uiLang,
  soundEnabled = true,
  disabled = false,
  onComplete,
}) => {
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const coreMaskRef = useRef<HTMLCanvasElement | null>(null);
  const tightCorridorRef = useRef<HTMLCanvasElement | null>(null);
  const freehandCorridorRef = useRef<HTMLCanvasElement | null>(null);
  const strokeSnapshotRef = useRef<ImageData | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [rep, setRep] = useState<1 | 2 | 3>(1);
  const [coverage, setCoverage] = useState(0);
  const [precision, setPrecision] = useState(100);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [statusTip, setStatusTip] = useState<{ kind: 'error' | 'warn' | 'ok'; text: string } | null>(
    null
  );
  const [autoEraseFlash, setAutoEraseFlash] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);

  const copy = tracerCopy(uiLang);

  const readingGuide = getLocalizedReadingGuide(
    traceChar.exampleWord,
    traceChar.romanization,
    uiLang,
    langCode
  );

  // Prevent iOS Safari / Messenger WebView vertical scroll bounce & jitter while dragging finger on canvas!
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const blockTouchScroll = (ev: TouchEvent) => {
      if (ev.cancelable) ev.preventDefault();
    };
    canvas.addEventListener('touchstart', blockTouchScroll, { passive: false });
    canvas.addEventListener('touchmove', blockTouchScroll, { passive: false });
    return () => {
      canvas.removeEventListener('touchstart', blockTouchScroll);
      canvas.removeEventListener('touchmove', blockTouchScroll);
    };
  }, []);

  // Build invisible dual-mask glyph targets (core recall mask + forgiving proximity corridor masks)
  useEffect(() => {
    setRep(1);
    setCoverage(0);
    setPrecision(100);
    setHasDrawn(false);
    setStatusTip(null);
    setAutoEraseFlash(false);
    setIsPeeking(false);
    strokeSnapshotRef.current = null;

    const drawCanvas = drawCanvasRef.current;
    if (drawCanvas) {
      const ctx = drawCanvas.getContext('2d', { willReadFrequently: true });
      ctx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    }

    coreMaskRef.current = createGlyphMask(traceChar.char, 20);
    tightCorridorRef.current = createGlyphMask(traceChar.char, 46);
    freehandCorridorRef.current = createGlyphMask(traceChar.char, 62);

    const timer = setTimeout(() => {
      speakNativePhrase(traceChar.char, ttsCode, false);
    }, 240);
    return () => clearTimeout(timer);
  }, [traceChar.char, ttsCode]);

  const clearCanvasOnly = (preserveTip = false) => {
    const ctx = drawCanvasRef.current?.getContext('2d', { willReadFrequently: true });
    ctx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    strokeSnapshotRef.current = null;
    setCoverage(0);
    setPrecision(100);
    setHasDrawn(false);
    if (!preserveTip) setStatusTip(null);
  };

  const triggerAutoEraseFlash = (message: string) => {
    playWrongChime(soundEnabled);
    setAutoEraseFlash(true);
    setStatusTip({ kind: 'error', text: message });
    setTimeout(() => setAutoEraseFlash(false), 520);
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const getActiveCorridorMask = () =>
    rep === 3 ? freehandCorridorRef.current : tightCorridorRef.current;

  const computeMetrics = () => {
    const drawCanvas = drawCanvasRef.current;
    const coreCanvas = coreMaskRef.current;
    const corridorCanvas = getActiveCorridorMask();
    if (!drawCanvas || !coreCanvas || !corridorCanvas) {
      return { recallPct: 0, precisionPct: 100, drawnPixels: 0, inkRatio: 0 };
    }

    const dCtx = drawCanvas.getContext('2d', { willReadFrequently: true });
    const cCtx = coreCanvas.getContext('2d', { willReadFrequently: true });
    const rCtx = corridorCanvas.getContext('2d', { willReadFrequently: true });
    if (!dCtx || !cCtx || !rCtx) {
      return { recallPct: 0, precisionPct: 100, drawnPixels: 0, inkRatio: 0 };
    }

    const dData = dCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
    const cData = cCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
    const rData = rCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;

    let coreTotal = 0;
    let coreCovered = 0;
    let drawnTotal = 0;
    let drawnOnCorridor = 0;

    for (let y = 0; y < CANVAS_SIZE; y += 2) {
      for (let x = 0; x < CANVAS_SIZE; x += 2) {
        const idx = (y * CANVAS_SIZE + x) * 4 + 3;
        const isCore = cData[idx] > 40;
        const isCorridor = rData[idx] > 40;
        const isDrawn = dData[idx] > 40;

        if (isCore) {
          coreTotal++;
          if (isDrawn) coreCovered++;
        }
        if (isDrawn) {
          drawnTotal++;
          if (isCorridor) drawnOnCorridor++;
        }
      }
    }

    if (coreTotal === 0) {
      return { recallPct: 100, precisionPct: 100, drawnPixels: drawnTotal, inkRatio: 1 };
    }

    const recallPct =
      drawnTotal === 0 ? 0 : Math.min(100, Math.round((coreCovered / coreTotal) * 135));
    const precisionPct =
      drawnTotal === 0 ? 100 : Math.round((drawnOnCorridor / drawnTotal) * 100);
    const inkRatio = drawnTotal / Math.max(1, coreTotal);

    setCoverage(recallPct);
    setPrecision(precisionPct);
    setHasDrawn(drawnTotal > 5);
    return { recallPct, precisionPct, drawnPixels: drawnTotal, inkRatio };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer events
    }

    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (ctx) {
      // Snapshot before this stroke so we can AUTO-ERASE it if the user scribbles off-track!
      strokeSnapshotRef.current = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    }

    isDrawingRef.current = true;
    setHasDrawn(true);
    if (statusTip?.kind !== 'ok') setStatusTip(null);

    const pt = getPointerPos(e);
    lastPointRef.current = pt;

    if (ctx) {
      ctx.fillStyle = '#102B1E';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || disabled) return;
    e.preventDefault();
    const pt = getPointerPos(e);
    const prev = lastPointRef.current;
    const ctx = drawCanvasRef.current?.getContext('2d', { willReadFrequently: true });

    if (ctx && prev) {
      ctx.strokeStyle = '#102B1E';
      ctx.lineWidth = 17;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    lastPointRef.current = pt;
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;

    const drawCanvas = drawCanvasRef.current;
    const corridorCanvas = getActiveCorridorMask();
    const snap = strokeSnapshotRef.current;

    if (drawCanvas && corridorCanvas && snap) {
      const dCtx = drawCanvas.getContext('2d', { willReadFrequently: true });
      const rCtx = corridorCanvas.getContext('2d', { willReadFrequently: true });
      if (dCtx && rCtx) {
        const after = dCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
        const before = snap.data;
        const rData = rCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;

        let newPixels = 0;
        let newOnTrack = 0;
        for (let y = 0; y < CANVAS_SIZE; y += 2) {
          for (let x = 0; x < CANVAS_SIZE; x += 2) {
            const idx = (y * CANVAS_SIZE + x) * 4 + 3;
            if (after[idx] > 40 && before[idx] <= 40) {
              newPixels++;
              if (rData[idx] > 40) newOnTrack++;
            }
          }
        }

        // Strict-yet-fair per-stroke precision check: reject off-track strokes or corner scribbles immediately!
        const minStrokePrecision = rep === 1 ? 0.56 : rep === 2 ? 0.48 : 0.36;
        if (newPixels >= 10 && newOnTrack / newPixels < minStrokePrecision) {
          dCtx.putImageData(snap, 0, 0);
          strokeSnapshotRef.current = null;
          computeMetrics();
          triggerAutoEraseFlash(copy.autoErasedStroke);
          return;
        }
      }
    }

    strokeSnapshotRef.current = null;
    computeMetrics();
  };

  const handlePeek = () => {
    setIsPeeking(true);
    setTimeout(() => setIsPeeking(false), 1200);
  };

  const requiredRecall = rep === 3 ? 30 : 40;
  const requiredPrecision = rep === 3 ? 42 : 58;

  const handleVerifyStroke = () => {
    const { recallPct, precisionPct, inkRatio } = computeMetrics();

    // If user scribbled broadly or filled the canvas with ink, auto-clear and ask to rewrite neatly!
    if (precisionPct < requiredPrecision || inkRatio > 3.6) {
      clearCanvasOnly(true);
      triggerAutoEraseFlash(copy.autoClearedAll);
      return;
    }

    if (recallPct >= requiredRecall) {
      if (rep < TOTAL_REPS) {
        playCorrectChime(soundEnabled);
        const nextRep = (rep + 1) as 2 | 3;
        clearCanvasOnly(true);
        setRep(nextRep);
        setStatusTip({
          kind: 'ok',
          text: nextRep === 2 ? copy.rep2Banner : copy.rep3Banner,
        });
        speakNativePhrase(traceChar.char, ttsCode, false);
      } else {
        onComplete(Math.round((recallPct + precisionPct) / 2));
      }
    } else {
      setStatusTip({
        kind: 'warn',
        text: rep === 3 ? copy.needMoreFreehand : copy.needMoreGuided,
      });
    }
  };

  const repSteps = [
    { num: 1, label: copy.r1 },
    { num: 2, label: copy.r2 },
    { num: 3, label: copy.r3 },
  ];

  const showFullDotted = rep === 1 || isPeeking;
  const showLightGhost = rep === 2 && !isPeeking;
  const isFreehandNoGuide = rep === 3 && !isPeeking;

  return (
    <div className="luxury-card w-full select-none rounded-3xl p-3 text-center sm:p-5">
      {/* Compact 3-Round Writing Progression Pills */}
      <div className="mb-2 grid grid-cols-3 gap-1.5 sm:mb-3 sm:gap-2">
        {repSteps.map((s) => {
          const done = rep > s.num || disabled;
          const active = rep === s.num && !disabled;
          return (
            <div
              key={s.num}
              className={`flex items-center justify-center gap-1 rounded-xl border px-1.5 py-1 text-[10px] font-bold transition sm:px-2 sm:py-1.5 sm:text-[11px] ${
                done
                  ? 'border-[#375D4B] bg-[#EEF5F1] text-[#102B1E]'
                  : active
                    ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-xs'
                    : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#8C9890]'
              }`}
            >
              {done && <CheckCircle2 size={11} className="shrink-0 text-[#375D4B]" />}
              <span className="truncate">{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* Single-Row Character Info + Audio Buttons */}
      <div className="mb-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:mb-3 sm:gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5D8] bg-[#FAF9F5] px-2.5 py-1 text-xs">
          <span className="font-extrabold text-[#102B1E]">{traceChar.romanization}</span>
          <span className="hidden text-[11px] text-[#375D4B] sm:inline">
            · {uiLang === 'th' ? traceChar.soundHintTh : traceChar.soundHintEn}
          </span>
        </div>

        <button
          type="button"
          onClick={() => speakNativePhrase(traceChar.char, ttsCode, false)}
          className="emerald-button inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold sm:px-3 sm:py-1.5"
        >
          <CountryFlag countryCode={countryCode} size="xs" />
          <Volume2 size={13} />
          <span>{copy.hear}</span>
        </button>

        <button
          type="button"
          onClick={() => speakNativePhrase(traceChar.exampleWord, ttsCode, true)}
          className="porcelain-button inline-flex max-w-[210px] items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold sm:max-w-none sm:px-3 sm:py-1.5"
        >
          <Snail size={12} className="shrink-0 text-[#B1975C]" />
          <span className="truncate">
            {traceChar.exampleWord} (
            {uiLang === 'th' ? traceChar.exampleMeaningTh : traceChar.exampleMeaningEn})
            {readingGuide ? ` · ${readingGuide.reading}` : ''}
          </span>
        </button>
      </div>

      {/* Interactive Calligraphy Tracing Square (Locked Touch + Responsive Zero-Scroll Size!) */}
      <div
        className={`relative mx-auto h-[212px] w-[212px] touch-none select-none overflow-hidden rounded-3xl border-2 bg-[#FFFEFA] shadow-inner transition-colors sm:h-[256px] sm:w-[256px] ${
          autoEraseFlash
            ? 'animate-gentle-shake border-rose-500 bg-rose-50/40 ring-4 ring-rose-400/30'
            : isFreehandNoGuide
              ? 'border-[#102B1E]'
              : 'border-[#D7C8A5]'
        }`}
      >
        <svg
          viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Traditional Calligraphy Grid (田) */}
          <line
            x1={CANVAS_SIZE / 2}
            y1="14"
            x2={CANVAS_SIZE / 2}
            y2={CANVAS_SIZE - 14}
            stroke="#E8E5D8"
            strokeDasharray="6 6"
            strokeWidth="1.5"
          />
          <line
            x1="14"
            y1={CANVAS_SIZE / 2}
            x2={CANVAS_SIZE - 14}
            y2={CANVAS_SIZE / 2}
            stroke="#E8E5D8"
            strokeDasharray="6 6"
            strokeWidth="1.5"
          />
          <rect
            x="16"
            y="16"
            width={CANVAS_SIZE - 32}
            height={CANVAS_SIZE - 32}
            rx="16"
            fill="none"
            stroke="#EFECE2"
            strokeWidth="1.5"
          />

          {/* Rep 1: Full Dotted Guide | Rep 2: Light Ghost Guide | Rep 3: NO GUIDE! */}
          {showFullDotted && (
            <text
              x={CANVAS_SIZE / 2}
              y={CANVAS_SIZE / 2 + 8}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#EFECE2"
              stroke="#B1975C"
              strokeWidth="2.4"
              strokeDasharray="6 5"
              fontSize="176"
              fontWeight="700"
              style={{
                fontFamily:
                  '"Noto Sans JP", "Noto Sans KR", "Noto Sans SC", "Noto Sans Thai", "Plus Jakarta Sans", sans-serif',
              }}
            >
              {traceChar.char}
            </text>
          )}

          {showLightGhost && (
            <text
              x={CANVAS_SIZE / 2}
              y={CANVAS_SIZE / 2 + 8}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="none"
              stroke="#B1975C"
              strokeOpacity="0.34"
              strokeWidth="1.8"
              strokeDasharray="5 7"
              fontSize="176"
              fontWeight="700"
              style={{
                fontFamily:
                  '"Noto Sans JP", "Noto Sans KR", "Noto Sans SC", "Noto Sans Thai", "Plus Jakarta Sans", sans-serif',
              }}
            >
              {traceChar.char}
            </text>
          )}
        </svg>

        {isFreehandNoGuide && !hasDrawn && (
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center">
            <span className="rounded-full bg-[#102B1E]/90 px-2.5 py-0.5 text-[10px] font-bold text-[#E8E5D8]">
              {copy.freehandBadge}
            </span>
          </div>
        )}

        <canvas
          ref={drawCanvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onPointerLeave={finishStroke}
          style={{ touchAction: 'none' }}
          className="relative z-10 h-full w-full cursor-crosshair touch-none"
        />
      </div>

      {/* Compact Live Dual Metrics (Coverage + On-Track Precision) */}
      <div className="mx-auto mt-2.5 max-w-xs sm:mt-3">
        <div className="mb-1 flex items-center justify-between text-[10px] font-bold sm:text-[11px]">
          <span className="text-[#375D4B]">
            {copy.coverage}:{' '}
            <strong className={coverage >= requiredRecall ? 'text-emerald-700' : 'text-[#B1975C]'}>
              {coverage}%
            </strong>
          </span>
          <span className="text-[#375D4B]">
            {copy.precision}:{' '}
            <strong
              className={
                precision >= requiredPrecision ? 'text-emerald-700' : 'text-rose-600'
              }
            >
              {precision}%
            </strong>
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[#E8E5D8] sm:h-2">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              autoEraseFlash
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-[#B1975C] to-[#102B1E]'
            }`}
            style={{ width: `${coverage}%` }}
          />
        </div>
      </div>

      {/* Compact Fixed-Height Feedback Slot so card never jumps vertically! */}
      <div className="mx-auto mt-2 flex min-h-[28px] max-w-sm items-center justify-center">
        {statusTip && (
          <div
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[10px] font-bold sm:text-xs ${
              statusTip.kind === 'error'
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : statusTip.kind === 'ok'
                  ? 'border-[#375D4B]/30 bg-[#EEF5F1] text-[#102B1E]'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {statusTip.kind === 'error' && <AlertTriangle size={12} className="shrink-0" />}
            <span>{statusTip.text}</span>
          </div>
        )}
      </div>

      {!disabled && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:mt-3">
          <button
            type="button"
            onClick={() => clearCanvasOnly(false)}
            className="porcelain-button inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold"
          >
            <Eraser size={13} className="text-[#375D4B]" />
            <span>{copy.clear}</span>
          </button>

          {rep === 3 && (
            <button
              type="button"
              onClick={handlePeek}
              className="porcelain-button inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-[#B1975C]"
            >
              <Eye size={13} />
              <span>{copy.peek}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!hasDrawn}
            onClick={handleVerifyStroke}
            className="emerald-button inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-40"
          >
            <Check size={14} />
            <span>{rep < TOTAL_REPS ? copy.nextRep(rep) : copy.finalCheck}</span>
          </button>
        </div>
      )}
    </div>
  );
};
