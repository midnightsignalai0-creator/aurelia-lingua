import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Eraser, Eye, PenTool, Snail, Volume2 } from 'lucide-react';
import type { TraceCharacterItem, UILang } from '../types';
import { CountryFlag } from './icons/CountryFlag';
import { playCorrectChime, speakNativePhrase } from '../utils/audio';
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
const TOTAL_REPS = 3; // Rep 1: Full Dotted Guide -> Rep 2: Light Ghost Guide -> Rep 3: Freehand (No Dotted Guide!)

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
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [rep, setRep] = useState<1 | 2 | 3>(1);
  const [coverage, setCoverage] = useState(0);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [gentleTip, setGentleTip] = useState<string | null>(null);
  const [repSuccessBanner, setRepSuccessBanner] = useState<string | null>(null);
  const [isPeeking, setIsPeeking] = useState(false);

  const readingGuide = getLocalizedReadingGuide(
    traceChar.exampleWord,
    traceChar.romanization,
    uiLang,
    langCode
  );

  // Build invisible target glyph mask & reset when character changes
  useEffect(() => {
    setRep(1);
    setCoverage(0);
    setHasDrawn(false);
    setGentleTip(null);
    setRepSuccessBanner(null);
    setIsPeeking(false);

    const drawCanvas = drawCanvasRef.current;
    if (drawCanvas) {
      const ctx = drawCanvas.getContext('2d');
      ctx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    }

    const mask = document.createElement('canvas');
    mask.width = CANVAS_SIZE;
    mask.height = CANVAS_SIZE;
    const mctx = mask.getContext('2d');
    if (mctx) {
      mctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      mctx.font =
        '700 176px "Noto Sans JP", "Noto Sans KR", "Noto Sans Thai", "Plus Jakarta Sans", sans-serif';
      mctx.textAlign = 'center';
      mctx.textBaseline = 'middle';
      mctx.lineWidth = 22;
      mctx.strokeStyle = '#000';
      mctx.fillStyle = '#000';
      mctx.strokeText(traceChar.char, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 8);
      mctx.fillText(traceChar.char, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 8);
    }
    maskCanvasRef.current = mask;

    const timer = setTimeout(() => {
      speakNativePhrase(traceChar.char, ttsCode, false);
    }, 240);
    return () => clearTimeout(timer);
  }, [traceChar.char, ttsCode]);

  const clearCanvasOnly = () => {
    const ctx = drawCanvasRef.current?.getContext('2d');
    ctx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    setCoverage(0);
    setHasDrawn(false);
    setGentleTip(null);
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

  const computeCoverage = () => {
    const drawCanvas = drawCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!drawCanvas || !maskCanvas) return 0;

    const dCtx = drawCanvas.getContext('2d');
    const mCtx = maskCanvas.getContext('2d');
    if (!dCtx || !mCtx) return 0;

    const dData = dCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
    const mData = mCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;

    let targetPixels = 0;
    let coveredPixels = 0;

    for (let y = 0; y < CANVAS_SIZE; y += 2) {
      for (let x = 0; x < CANVAS_SIZE; x += 2) {
        const idx = (y * CANVAS_SIZE + x) * 4 + 3;
        if (mData[idx] > 40) {
          targetPixels++;
          if (dData[idx] > 40) {
            coveredPixels++;
          }
        }
      }
    }

    if (targetPixels === 0) return 100;
    const pct = Math.min(100, Math.round((coveredPixels / targetPixels) * 150));
    setCoverage(pct);
    return pct;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    setHasDrawn(true);
    setGentleTip(null);
    setRepSuccessBanner(null);
    const pt = getPointerPos(e);
    lastPointRef.current = pt;

    const ctx = drawCanvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#102B1E';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || disabled) return;
    const pt = getPointerPos(e);
    const prev = lastPointRef.current;
    const ctx = drawCanvasRef.current?.getContext('2d');

    if (ctx && prev) {
      ctx.strokeStyle = '#102B1E';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    computeCoverage();
  };

  const handlePeek = () => {
    setIsPeeking(true);
    setTimeout(() => setIsPeeking(false), 1400);
  };

  // Slightly gentler threshold on Rep 3 (No Dotted Guide Freehand Memory!)
  const requiredThreshold = rep === 3 ? 28 : 38;

  const handleVerifyStroke = () => {
    const score = computeCoverage();
    if (score >= requiredThreshold) {
      if (rep < TOTAL_REPS) {
        playCorrectChime(soundEnabled);
        const nextRep = (rep + 1) as 2 | 3;
        setRepSuccessBanner(
          nextRep === 2
            ? uiLang === 'th'
              ? 'ยอดเยี่ยม! รอบที่ 2 รอยประจะจางลง — ลองเขียนซ้ำอีกครั้ง'
              : 'Great! Round 2 uses a lighter ghost guide — write it again!'
            : uiLang === 'th'
              ? 'เก่งมาก! รอบที่ 3 ไม่มีรอยประแล้ว — ลองเขียนเองจากความจำ!'
              : 'Awesome! Round 3 has NO dotted guide — write from memory!'
        );
        setRep(nextRep);
        clearCanvasOnly();
        speakNativePhrase(traceChar.char, ttsCode, false);
      } else {
        onComplete(score);
      }
    } else {
      setGentleTip(
        rep === 3
          ? uiLang === 'th'
            ? 'ลองเขียนตัวอักษรให้เต็มกรอบกลางมากขึ้น (หรือกด "แอบดู 1 วิ" เพื่อทบทวนรูปร่าง)'
            : 'Try drawing the character larger in the center (or tap Peek to preview).'
          : uiLang === 'th'
            ? 'ยังวาดตามรอยประไม่ครบเส้น — ลองลากเส้นเพิ่มแล้วกดตรวจอีกครั้งครับ'
            : 'Trace a bit more along the dotted lines, then check again!'
      );
    }
  };

  const repSteps = [
    { num: 1, labelTh: 'รอบ 1: รอยประชัด', labelEn: '1: Full Guide' },
    { num: 2, labelTh: 'รอบ 2: รอยประจาง', labelEn: '2: Light Guide' },
    { num: 3, labelTh: 'รอบ 3: เขียนเอง (ไม่มีรอยประ)', labelEn: '3: Freehand (No Guide)' },
  ];

  // Guide visibility per rep
  const showFullDotted = rep === 1 || isPeeking;
  const showLightGhost = rep === 2 && !isPeeking;
  const isFreehandNoGuide = rep === 3 && !isPeeking;

  return (
    <div className="luxury-card rounded-3xl p-5 text-center sm:p-7">
      <div className="mb-3 flex items-center justify-center gap-2">
        <PenTool size={17} className="text-[#B1975C]" />
        <span className="text-xs font-bold uppercase tracking-wider text-[#102B1E]">
          {rep === 3
            ? uiLang === 'th'
              ? 'รอบที่ 3/3: เขียนตัวอักษรจากความจำ (ไม่มีรอยประ)'
              : 'Round 3/3: Write from Memory (No Dotted Guide)'
            : uiLang === 'th'
              ? `รอบที่ ${rep}/3: ใช้เมาส์ลากวาดตามรอยประ`
              : `Round ${rep}/3: Trace along the dotted outline`}
        </span>
      </div>

      {/* 3-Round Writing Progression Pills */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        {repSteps.map((s) => {
          const done = rep > s.num || disabled;
          const active = rep === s.num && !disabled;
          return (
            <div
              key={s.num}
              className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-bold transition ${
                done
                  ? 'border-[#375D4B] bg-[#EEF5F1] text-[#102B1E]'
                  : active
                    ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-xs'
                    : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#8C9890]'
              }`}
            >
              {done && <CheckCircle2 size={12} className="text-[#375D4B]" />}
              <span className="truncate">{uiLang === 'th' ? s.labelTh : s.labelEn}</span>
            </div>
          );
        })}
      </div>

      {/* Character Info + Native Sound + Localized Reading */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] px-3.5 py-1.5">
          <span className="text-base font-bold text-[#102B1E]">{traceChar.romanization}</span>
          <span className="text-xs text-[#375D4B]">
            · {uiLang === 'th' ? traceChar.soundHintTh : traceChar.soundHintEn}
          </span>
        </div>

        <button
          type="button"
          onClick={() => speakNativePhrase(traceChar.char, ttsCode, false)}
          className="emerald-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
        >
          <CountryFlag countryCode={countryCode} size="xs" />
          <Volume2 size={14} />
          <span>{uiLang === 'th' ? 'ฟังเสียงอักษร' : 'Hear Sound'}</span>
        </button>

        <button
          type="button"
          onClick={() => speakNativePhrase(traceChar.exampleWord, ttsCode, true)}
          className="porcelain-button inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
        >
          <Snail size={13} className="text-[#B1975C]" />
          <span>
            {traceChar.exampleWord} (
            {uiLang === 'th' ? traceChar.exampleMeaningTh : traceChar.exampleMeaningEn})
            {readingGuide ? ` · ${readingGuide.reading}` : ''}
          </span>
        </button>
      </div>

      {repSuccessBanner && (
        <div className="mx-auto mb-3 max-w-md rounded-xl border border-[#375D4B]/30 bg-[#EEF5F1] px-3.5 py-2 text-xs font-bold text-[#102B1E]">
          ✨ {repSuccessBanner}
        </div>
      )}

      {/* Interactive Calligraphy Tracing Square */}
      <div
        className={`relative mx-auto h-[280px] w-[280px] select-none overflow-hidden rounded-3xl border-2 bg-[#FFFEFA] shadow-inner transition ${
          isFreehandNoGuide ? 'border-[#102B1E]' : 'border-[#D7C8A5]'
        }`}
      >
        <svg
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
          className="pointer-events-none absolute inset-0"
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
                  '"Noto Sans JP", "Noto Sans KR", "Noto Sans Thai", "Plus Jakarta Sans", sans-serif',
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
              strokeOpacity="0.32"
              strokeWidth="1.8"
              strokeDasharray="5 7"
              fontSize="176"
              fontWeight="700"
              style={{
                fontFamily:
                  '"Noto Sans JP", "Noto Sans KR", "Noto Sans Thai", "Plus Jakarta Sans", sans-serif',
              }}
            >
              {traceChar.char}
            </text>
          )}
        </svg>

        {/* Freehand Mode Pill Badge */}
        {isFreehandNoGuide && !hasDrawn && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
            <span className="rounded-full bg-[#102B1E]/90 px-3 py-1 text-[10px] font-bold text-[#E8E5D8]">
              {uiLang === 'th' ? 'โหมดเขียนเอง — ไม่มีรอยประ' : 'Freehand — No Guide'}
            </span>
          </div>
        )}

        <canvas
          ref={drawCanvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative z-10 h-full w-full cursor-crosshair touch-none"
        />
      </div>

      {/* Live Coverage Bar */}
      <div className="mx-auto mt-4 max-w-xs">
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
          <span className="text-[#375D4B]">
            {uiLang === 'th'
              ? `ความแม่นยำลายเส้น (รอบ ${rep}/${TOTAL_REPS})`
              : `Stroke Accuracy (Rep ${rep}/${TOTAL_REPS})`}
          </span>
          <span className={coverage >= requiredThreshold ? 'text-[#375D4B]' : 'text-[#B1975C]'}>
            {coverage}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#E8E5D8]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#B1975C] to-[#102B1E] transition-all duration-300"
            style={{ width: `${coverage}%` }}
          />
        </div>
      </div>

      {gentleTip && (
        <div className="mx-auto mt-3 max-w-sm rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900">
          {gentleTip}
        </div>
      )}

      {!disabled && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={clearCanvasOnly}
            className="porcelain-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <Eraser size={14} className="text-[#375D4B]" />
            <span>{uiLang === 'th' ? 'ล้างวาดใหม่' : 'Clear'}</span>
          </button>

          {rep === 3 && (
            <button
              type="button"
              onClick={handlePeek}
              className="porcelain-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#B1975C]"
            >
              <Eye size={14} />
              <span>{uiLang === 'th' ? 'แอบดู 1 วิ' : 'Peek 1s'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!hasDrawn}
            onClick={handleVerifyStroke}
            className="emerald-button inline-flex items-center gap-1.5 rounded-xl px-6 py-2.5 text-xs font-bold disabled:opacity-40"
          >
            <Check size={15} />
            <span>
              {rep < TOTAL_REPS
                ? uiLang === 'th'
                  ? `ผ่านรอบ ${rep} → ไปรอบ ${rep + 1}`
                  : `Check Rep ${rep} → Next`
                : uiLang === 'th'
                  ? 'ตรวจรอบสุดท้าย (ไม่มีรอยประ)'
                  : 'Check Final Freehand'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
