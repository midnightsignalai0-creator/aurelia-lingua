import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  Flame,
  Info,
  Loader2,
  Mic,
  MicOff,
  Repeat,
  RotateCcw,
  Shield,
  Snail,
  Sparkles,
  Volume2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildExercisesForLesson,
  getActiveWordCountForRound,
  hydrateLessonPhrases,
} from '../data/curriculum';
import { t } from '../data/i18n';
import { getLanguageByCode, getNativeLearnerOption } from '../data/worldLanguages';
import type { ActiveLessonSession, ExerciseItem } from '../types';
import {
  AcousticWaveIcon,
  CrystalGemIcon,
  GildedMicIcon,
  LuxuryFlameIcon,
  RubyHeartIcon,
  SovereignCrownIcon,
} from './icons/LuxuryIcons';
import { CountryFlag } from './icons/CountryFlag';
import { CharacterTracer } from './CharacterTracer';
import {
  createSpeechRecognizer,
  evaluatePronunciation,
  playCorrectChime,
  playFlameIgniteSound,
  playLessonFanfare,
  playTileClick,
  playWrongChime,
  speakNativePhrase,
  translateViaGoogle,
} from '../utils/audio';
import { getLocalizedReadingGuide } from '../utils/pronunciationGuide';

interface BankTile {
  id: string;
  word: string;
}

interface WordLookupState {
  word: string;
  loading: boolean;
  meaning: string;
  romanization: string;
}

export const LessonPlayer: React.FC = () => {
  const { activeSession } = useApp();
  if (!activeSession) return null;
  return <LessonPlayerInner activeSession={activeSession} />;
};

const LessonPlayerInner: React.FC<{ activeSession: ActiveLessonSession }> = ({
  activeSession,
}) => {
  const {
    state,
    closeLessonSession,
    startLessonSession,
    loseHeart,
    completeLesson,
    unlockSectionViaExam,
    markPhraseLearned,
  } = useApp();

  const ui = state.uiLang;
  const nativeProfile = getNativeLearnerOption(ui);
  const lang = getLanguageByCode(activeSession.languageCode);

  const isSkipExam = Boolean(activeSession.isSkipExam);
  const maxExamMistakes = activeSession.maxExamMistakes ?? 3;

  const [hydratedLesson, setHydratedLesson] = useState(activeSession.lesson);
  const [isHydrating, setIsHydrating] = useState(Boolean(activeSession.lesson.needsTranslation));
  const [examMistakes, setExamMistakes] = useState(0);
  const [examFailed, setExamFailed] = useState(false);

  // Hydrate thematic unit seed phrases via Google Translate when launching Units 4–20 in non-English languages
  useEffect(() => {
    let cancelled = false;
    setExamMistakes(0);
    setExamFailed(false);

    if (activeSession.lesson.needsTranslation) {
      setIsHydrating(true);
      hydrateLessonPhrases(activeSession.lesson, activeSession.languageCode).then((ready) => {
        if (!cancelled) {
          setHydratedLesson(ready);
          setIsHydrating(false);
        }
      });
    } else {
      setHydratedLesson(activeSession.lesson);
      setIsHydrating(false);
    }
    return () => {
      cancelled = true;
    };
  }, [activeSession.lesson, activeSession.languageCode]);

  const initialQueue = useMemo(
    () =>
      buildExercisesForLesson(
        hydratedLesson,
        isSkipExam ? 4 : activeSession.roundNumber,
        ui,
        activeSession.modeFilter ?? 'all'
      ),
    [hydratedLesson, isSkipExam, activeSession.roundNumber, activeSession.modeFilter, ui]
  );

  const [queue, setQueue] = useState<ExerciseItem[]>(initialQueue);
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  // Per-exercise states
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [localizedMeaning, setLocalizedMeaning] = useState('');
  const [translatedChoices, setTranslatedChoices] = useState<Record<string, string>>({});

  // Tap-to-translate word popover
  const [wordLookup, setWordLookup] = useState<WordLookupState | null>(null);

  // Listen-Tap state + Forgiving "Almost There" Word-Ring Warning (doesn't immediately fail!)
  const [bankTiles, setBankTiles] = useState<BankTile[]>([]);
  const [selectedTiles, setSelectedTiles] = useState<BankTile[]>([]);
  const [softWarningIndices, setSoftWarningIndices] = useState<number[]>([]);
  const [softWarningMessage, setSoftWarningMessage] = useState<string | null>(null);
  const [usedSoftWarning, setUsedSoftWarning] = useState(false);

  // Listen-Choice state
  const [chosenOptionId, setChosenOptionId] = useState<string | null>(null);

  // Speak-Repeat state
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [pronScore, setPronScore] = useState<number | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const recognizerRef = useRef<{ start: () => void; stop: () => void } | null>(null);

  // Match-Pairs state
  const [leftPairs, setLeftPairs] = useState<{ id: string; text: string; rom?: string }[]>([]);
  const [rightPairs, setRightPairs] = useState<{ id: string; text: string }[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [pairFlashError, setPairFlashError] = useState<string | null>(null);

  // Completion state
  const [completionResult, setCompletionResult] = useState<{
    xpGained: number;
    gemsGained: number;
    accuracy: number;
    flameIgnitedNow: boolean;
    newStreak: number;
    bestCombo: number;
    comboBonusXp: number;
  } | null>(null);

  const currentExercise = queue[index];

  // Detect whether this phrase is genuinely NEW (never mastered before!)
  const isNewWord = Boolean(
    currentExercise &&
      !currentExercise.isRetry &&
      currentExercise.type !== 'match-pairs' &&
      currentExercise.type !== 'trace-script' &&
      !state.learnedPhraseIds[currentExercise.phrase.id]
  );

  // Localized reading guide (e.g., Thai learner studying Spanish "Hola" -> "โอ-ล่า")
  const phraseReadingGuide = currentExercise
    ? getLocalizedReadingGuide(
        currentExercise.phrase.target,
        currentExercise.phrase.romanization,
        ui,
        lang.code
      )
    : null;

  const recordCorrect = () => {
    setAttemptsCount((a) => a + 1);
    setCorrectCount((c) => c + 1);
    setComboCount((prev) => {
      const next = prev + 1;
      setMaxCombo((m) => Math.max(m, next));
      return next;
    });
    setFeedback('correct');
    playCorrectChime(state.soundEnabled);
  };

  const recordWrong = (ex: ExerciseItem) => {
    setAttemptsCount((a) => a + 1);
    setComboCount(0);
    setFeedback('wrong');
    playWrongChime(state.soundEnabled);

    if (isSkipExam) {
      setExamMistakes((prev) => {
        const next = prev + 1;
        if (next > maxExamMistakes) {
          setExamFailed(true);
        }
        return next;
      });
      return;
    }

    if (activeSession.modeFilter === 'all') loseHeart();
    queueRetry(ex);
  };

  useEffect(() => {
    setQueue(initialQueue);
    setIndex(0);
    setCorrectCount(0);
    setAttemptsCount(0);
    setComboCount(0);
    setMaxCombo(0);
    setCompletionResult(null);
  }, [initialQueue]);

  // Authentic Native Audio Playback (Always target language's true native accent!)
  const playNativeAudio = (text: string, slow = false) => {
    speakNativePhrase(
      text,
      lang.ttsCode,
      slow,
      () => setIsSpeakingAudio(true),
      () => setIsSpeakingAudio(false)
    );
  };

  // Optional Explanation Audio in the Learner's Own Native Accent (e.g., Korean for Korean learner!)
  const playLearnerExplanationAudio = (text: string) => {
    speakNativePhrase(text, nativeProfile.ttsCode, false);
  };

  // Tap ANY word to hear its authentic native pronunciation & see its exact meaning in the learner's language!
  const handleInspectWord = async (word: string) => {
    const clean = word.trim();
    if (!clean) return;
    playNativeAudio(clean, false);
    setWordLookup({ word: clean, loading: true, meaning: '', romanization: '' });
    const res = await translateViaGoogle(clean, lang.ttsCode, nativeProfile.ttsCode);
    setWordLookup({
      word: clean,
      loading: false,
      meaning: res.translatedText,
      romanization: res.romanization,
    });
  };

  // Setup each exercise & dynamically localize sentence meanings for non-TH/EN learners (e.g., Korean, Japanese, French...)
  useEffect(() => {
    if (!currentExercise || completionResult) return;
    setFeedback('idle');
    setShowHint(false);
    setChosenOptionId(null);
    setTranscript('');
    setPronScore(null);
    setMicError(null);
    setWordLookup(null);
    setSoftWarningIndices([]);
    setSoftWarningMessage(null);
    setUsedSoftWarning(false);
    setIsRecording(false);
    recognizerRef.current?.stop();

    const baseMeaning =
      ui === 'th' ? currentExercise.phrase.meaningTh : currentExercise.phrase.meaningEn;
    setLocalizedMeaning(baseMeaning);

    let cancelled = false;

    // For learners from Korea, Japan, China, France, Spain, Germany, Vietnam, Indonesia:
    // Automatically translate the phrase meaning & choice labels into their native language via Google Translate!
    if (ui !== 'th' && ui !== 'en') {
      translateViaGoogle(currentExercise.phrase.meaningEn, 'en', nativeProfile.ttsCode).then(
        (res) => {
          if (!cancelled && res.translatedText) setLocalizedMeaning(res.translatedText);
        }
      );

      if (currentExercise.type === 'listen-choice' && currentExercise.choices) {
        Promise.all(
          currentExercise.choices.map(async (ch) => {
            const tr = await translateViaGoogle(ch.text, 'en', nativeProfile.ttsCode);
            return [ch.id, tr.translatedText] as const;
          })
        ).then((entries) => {
          if (!cancelled) setTranslatedChoices(Object.fromEntries(entries));
        });
      }
    } else {
      setTranslatedChoices({});
    }

    if (currentExercise.type === 'listen-tap' && currentExercise.wordBank) {
      setBankTiles(
        currentExercise.wordBank.map((word, idx) => ({ id: `${idx}-${word}`, word }))
      );
      setSelectedTiles([]);
    }

    if (currentExercise.type === 'match-pairs' && currentExercise.pairs) {
      const pairs = currentExercise.pairs;
      setLeftPairs(pairs.map((p) => ({ id: p.id, text: p.target, rom: p.romanization })));
      const shuffledRight = [...pairs]
        .sort(() => Math.random() - 0.5)
        .map((p) => ({ id: p.id, text: p.meaning }));
      setRightPairs(shuffledRight);
      setSelectedLeft(null);
      setMatchedIds([]);

      if (ui !== 'th' && ui !== 'en') {
        Promise.all(
          shuffledRight.map(async (item) => {
            const tr = await translateViaGoogle(item.text, 'en', nativeProfile.ttsCode);
            return { id: item.id, text: tr.translatedText || item.text };
          })
        ).then((localized) => {
          if (!cancelled) setRightPairs(localized);
        });
      }
    }

    // Auto-play authentic native voice
    if (
      currentExercise.type === 'listen-tap' ||
      currentExercise.type === 'listen-choice' ||
      currentExercise.type === 'speak-repeat'
    ) {
      const timer = setTimeout(() => {
        playNativeAudio(currentExercise.phrase.target, false);
      }, 260);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [index, currentExercise?.id, completionResult, ui]);

  const handleSelectTile = (tile: BankTile) => {
    if (feedback !== 'idle') return;
    playTileClick(state.soundEnabled);
    playNativeAudio(tile.word, false);
    setSoftWarningIndices([]);
    setSoftWarningMessage(null);
    setBankTiles((prev) => prev.filter((tItem) => tItem.id !== tile.id));
    setSelectedTiles((prev) => [...prev, tile]);
  };

  const handleRemoveTile = (tile: BankTile) => {
    if (feedback !== 'idle') return;
    playTileClick(state.soundEnabled);
    setSoftWarningIndices([]);
    setSoftWarningMessage(null);
    setSelectedTiles((prev) => prev.filter((tItem) => tItem.id !== tile.id));
    setBankTiles((prev) => [...prev, tile]);
  };

  const handleToggleMic = () => {
    if (feedback !== 'idle') return;
    if (isRecording) {
      recognizerRef.current?.stop();
      setIsRecording(false);
      return;
    }

    setMicError(null);
    setTranscript('');
    setPronScore(null);

    const rec = createSpeechRecognizer(lang.bcp47, {
      onInterim: (text) => setTranscript(text),
      onFinal: (finalText) => {
        setTranscript(finalText);
        const score = evaluatePronunciation(
          finalText,
          currentExercise.phrase.target,
          currentExercise.phrase.romanization
        );
        setPronScore(score);
        if (score >= 52) {
          recordCorrect();
        } else {
          recordWrong(currentExercise);
        }
      },
      onError: (err) => {
        setIsRecording(false);
        setMicError(
          err === 'not-allowed'
            ? ui === 'th'
              ? 'กรุณาอนุญาตการใช้ไมโครโฟน หรือกดปุ่มทดสอบออกเสียงด้านล่าง'
              : 'Please allow microphone permission, or use Voice Self-Check below.'
            : t(ui, 'micUnsupported')
        );
      },
      onEnd: () => {
        setIsRecording(false);
      },
    });

    if (!rec) {
      setMicError(t(ui, 'micUnsupported'));
      return;
    }

    recognizerRef.current = rec;
    try {
      setIsRecording(true);
      rec.start();
    } catch {
      setIsRecording(false);
      setMicError(t(ui, 'micUnsupported'));
    }
  };

  const handleSelfCheckSpeak = () => {
    if (feedback !== 'idle') return;
    playNativeAudio(currentExercise.phrase.target, false);
    setTranscript(currentExercise.phrase.target);
    setPronScore(96);
    recordCorrect();
  };

  const handleSelectLeftPair = (id: string, text: string) => {
    if (matchedIds.includes(id) || feedback !== 'idle') return;
    playTileClick(state.soundEnabled);
    playNativeAudio(text, false);
    setSelectedLeft(id);
  };

  const handleSelectRightPair = (id: string) => {
    if (!selectedLeft || matchedIds.includes(id) || feedback !== 'idle') return;
    if (selectedLeft === id) {
      playCorrectChime(state.soundEnabled);
      const nextMatched = [...matchedIds, id];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      if (nextMatched.length === leftPairs.length) {
        recordCorrect();
      }
    } else {
      playWrongChime(state.soundEnabled);
      setPairFlashError(id);
      setTimeout(() => setPairFlashError(null), 500);
      setSelectedLeft(null);
    }
  };

  const queueRetry = (ex: ExerciseItem) => {
    setQueue((prev) => [
      ...prev,
      {
        ...ex,
        id: `${ex.id}-retry-${Date.now()}`,
        isRetry: true,
      },
    ]);
  };

  const handleCheck = () => {
    if (!currentExercise || feedback !== 'idle') return;

    if (currentExercise.type === 'listen-tap') {
      const expectedTokens = currentExercise.phrase.tokens;
      const userWords = selectedTiles.map((s) => s.word);
      const userAnswer = userWords.join(' ').trim();
      const expected = expectedTokens.join(' ').trim();
      const isRight = userAnswer.toLowerCase() === expected.toLowerCase();

      if (isRight) {
        setSoftWarningIndices([]);
        setSoftWarningMessage(null);
        recordCorrect();
        return;
      }

      // Forgiving Smart Check (normal learning mode): If user swapped 1–2 words on first try,
      // circle ONLY the misplaced word(s) WITHOUT losing a heart! (Skip Exams grade strictly)
      if (!usedSoftWarning && !isSkipExam) {
        const wrongIdxs: number[] = [];
        userWords.forEach((w, idx) => {
          const exp = expectedTokens[idx];
          if (!exp || w.toLowerCase() !== exp.toLowerCase()) {
            wrongIdxs.push(idx);
          }
        });
        const expectedSet = new Set(expectedTokens.map((x) => x.toLowerCase()));
        const overlapCount = userWords.filter((w) => expectedSet.has(w.toLowerCase())).length;
        const isMinorSlip =
          wrongIdxs.length <= 2 ||
          overlapCount >= Math.max(1, expectedTokens.length - 1);

        if (isMinorSlip) {
          setUsedSoftWarning(true);
          setSoftWarningIndices(wrongIdxs.length > 0 ? wrongIdxs : [userWords.length - 1]);
          setSoftWarningMessage(
            ui === 'th'
              ? 'ยังไม่ถูก — ลองดูคำที่วงกรอบสีทองไว้ (อาจสลับตำแหน่งหรือเลือกผิดคำ) แตะแก้ไขแล้วลองตรวจอีกครั้ง (ยังไม่เสียหัวใจ)'
              : 'Not quite yet — check the circled word(s) and try rearranging them! (No heart lost)'
          );
          playTileClick(state.soundEnabled);
          return;
        }
      }

      setSoftWarningIndices([]);
      setSoftWarningMessage(null);
      recordWrong(currentExercise);
    } else if (currentExercise.type === 'listen-choice') {
      const chosen = currentExercise.choices?.find((c) => c.id === chosenOptionId);
      if (chosen?.isCorrect) {
        recordCorrect();
      } else {
        recordWrong(currentExercise);
      }
    }
  };

  const handleContinue = () => {
    // Mark phrase as learned once the user finishes it correctly so it won't re-show "New Word!" next time
    if (feedback === 'correct' && currentExercise) {
      markPhraseLearned(currentExercise.phrase.id);
    }

    if (index + 1 >= queue.length) {
      const accuracy = Math.max(
        60,
        Math.round((correctCount / Math.max(1, attemptsCount)) * 100)
      );

      if (isSkipExam && activeSession.targetSectionNumber) {
        const reward = unlockSectionViaExam(
          activeSession.languageCode,
          activeSession.targetSectionNumber
        );
        playLessonFanfare(state.soundEnabled);
        setCompletionResult({
          xpGained: reward.xpGained,
          gemsGained: reward.gemsGained,
          accuracy,
          flameIgnitedNow: false,
          newStreak: state.currentStreak,
          bestCombo: maxCombo,
          comboBonusXp: 0,
        });
        return;
      }

      const comboBonusXp = maxCombo >= 3 ? maxCombo * 3 : 0;
      const res = completeLesson({
        languageCode: activeSession.languageCode,
        lessonId: activeSession.lesson.id,
        roundNumber: activeSession.roundNumber,
        accuracy,
        baseXp: activeSession.lesson.xpReward + comboBonusXp,
      });
      if (res.flameIgnitedNow) {
        playFlameIgniteSound(state.soundEnabled);
      } else {
        playLessonFanfare(state.soundEnabled);
      }
      setCompletionResult({ ...res, accuracy, bestCombo: maxCombo, comboBonusXp });
    } else {
      setIndex((i) => i + 1);
    }
  };

  const canCheck =
    (currentExercise?.type === 'listen-tap' && selectedTiles.length > 0) ||
    (currentExercise?.type === 'listen-choice' && chosenOptionId !== null);

  const progressPct = Math.round(
    ((index + (feedback !== 'idle' ? 1 : 0)) / Math.max(1, queue.length)) * 100
  );

  // Reusable Clickable Word Tokens Row ("กดที่ตัวคำศัพท์ได้ว่า คำนั้นแปลว่าอะไร")
  const renderInteractiveTokens = (tokens: string[]) => (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {tokens.map((tok, i) => {
        const isActive = wordLookup?.word === tok;
        return (
          <button
            key={`${tok}-${i}`}
            type="button"
            onClick={() => handleInspectWord(tok)}
            className={`rounded-xl border px-3 py-1.5 font-luxury text-xl font-bold transition sm:text-2xl ${
              isActive
                ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-sm'
                : isNewWord
                  ? 'border-[#B1975C] bg-[#FFF4D2] text-[#102B1E] shadow-[0_0_0_3px_rgba(177,151,92,0.18)] hover:bg-[#FCEBB8]'
                  : 'border-dashed border-[#B1975C] bg-white text-[#102B1E] hover:border-solid hover:bg-[#FAF5E8]'
            }`}
            title={t(ui, 'tapWordInfo')}
          >
            {tok}
          </button>
        );
      })}
    </div>
  );

  // Reusable Localized Pronunciation Reading Pill (e.g. Thai reading for Spanish "Hola" -> "โอ-ล่า")
  const renderReadingGuidePill = () => {
    if (!phraseReadingGuide) return null;
    return (
      <div className="mt-2.5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#D7C8A5] bg-[#FFFDF7] px-3.5 py-1 text-xs">
        <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
        <span className="font-semibold text-[#B1975C]">{phraseReadingGuide.label}:</span>
        <span className="font-bold text-[#102B1E]">{phraseReadingGuide.reading}</span>
        {currentExercise?.phrase.romanization &&
          currentExercise.phrase.romanization !== phraseReadingGuide.reading && (
            <span className="text-[11px] italic text-[#375D4B]/80">
              ({currentExercise.phrase.romanization})
            </span>
          )}
      </div>
    );
  };

  // Reusable Tap-to-Translate Meaning Card (now includes localized reading guide!)
  const renderWordLookupCard = () => {
    if (!wordLookup) return null;
    const lookupReading = getLocalizedReadingGuide(
      wordLookup.word,
      wordLookup.romanization || undefined,
      ui,
      lang.code
    );
    return (
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[#B1975C] bg-[#FAF9F5] p-4 text-left shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#102B1E] text-[#D7C8A5]">
            <BookOpen size={17} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-bold text-[#102B1E]">{wordLookup.word}</span>
              {lookupReading && (
                <span className="rounded-full bg-[#FFF4D2] px-2 py-0.5 text-[11px] font-bold text-[#102B1E]">
                  {lookupReading.label}: {lookupReading.reading}
                </span>
              )}
              {wordLookup.romanization && (
                <span className="text-xs italic text-[#B1975C]">({wordLookup.romanization})</span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#375D4B]">
              <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
              <span className="font-medium">{t(ui, 'wordMeaningLabel')}:</span>
              {wordLookup.loading ? (
                <Loader2 size={13} className="animate-spin text-[#B1975C]" />
              ) : (
                <span className="font-bold text-[#102B1E]">{wordLookup.meaning}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => playNativeAudio(wordLookup.word, false)}
            className="emerald-button inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold"
          >
            <Volume2 size={13} />
            <span>{lang.nativeName.split(' ')[0]}</span>
          </button>
          {!wordLookup.loading && wordLookup.meaning && (
            <button
              type="button"
              onClick={() => playLearnerExplanationAudio(wordLookup.meaning)}
              className="porcelain-button inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold"
              title={t(ui, 'listenExplanation')}
            >
              <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
              <Volume2 size={12} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setWordLookup(null)}
            className="rounded-lg p-1 text-[#375D4B] hover:bg-[#E8E5D8]"
            aria-label="Close word definition"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    );
  };

  // === HYDRATION LOADING SCREEN (for dynamic Units 4–20) ===
  if (isHydrating) {
    return (
      <div className="bg-atelier-canvas fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="luxury-card animate-card-in flex flex-col items-center rounded-3xl px-10 py-9 text-center">
          <Loader2 size={34} className="mb-3 animate-spin text-[#B1975C]" />
          <div className="font-luxury text-2xl font-bold text-[#102B1E]">
            {ui === 'th' ? 'กำลังเตรียมบทเรียนสำเนียงเจ้าของภาษา...' : 'Preparing Authentic Native Lesson...'}
          </div>
          <p className="mt-1 text-xs text-[#375D4B]">
            {lang.nativeName} · {ui === 'th' ? activeSession.lesson.titleTh : activeSession.lesson.titleEn}
          </p>
        </div>
      </div>
    );
  }

  // === SKIP SECTION EXAM FAILED SCREEN (More than 3 Mistakes!) ===
  if (examFailed && isSkipExam) {
    return (
      <div className="bg-atelier-canvas fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="luxury-card animate-card-in w-full max-w-md rounded-[32px] p-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 border-rose-200 bg-rose-50 text-rose-600">
            <XCircle size={42} />
          </div>
          <h2 className="font-luxury text-3xl font-bold text-[#102B1E]">
            {ui === 'th' ? 'ยังไม่ผ่านการสอบข้ามเซกชัน' : 'Placement Exam Not Passed'}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#375D4B]">
            {ui === 'th'
              ? `คุณตอบผิดเกิน ${maxExamMistakes} ครั้งแล้ว — ลองทบทวนบทเรียนในเซกชันก่อนหน้าอีกนิด แล้วกลับมาสอบใหม่ได้ทุกเมื่อ!`
              : `You exceeded the ${maxExamMistakes}-mistake limit. Review the previous section briefly and try again anytime!`}
          </p>
          <div className="mt-6 space-y-2.5">
            <button
              onClick={() => {
                setExamMistakes(0);
                setExamFailed(false);
                setIndex(0);
                setCorrectCount(0);
                setAttemptsCount(0);
                setComboCount(0);
                setMaxCombo(0);
                setQueue(initialQueue);
              }}
              className="emerald-button w-full rounded-2xl py-3.5 text-sm font-bold"
            >
              {ui === 'th' ? 'ลองสอบใหม่อีกครั้ง' : 'Retake Placement Exam'}
            </button>
            <button
              onClick={closeLessonSession}
              className="porcelain-button w-full rounded-2xl py-3 text-sm font-bold"
            >
              {t(ui, 'backToPath')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // === COMPLETION SCREEN ===
  if (completionResult) {
    const nextRound = Math.min(activeSession.lesson.maxRounds, activeSession.roundNumber + 1);
    return (
      <div className="bg-atelier-canvas fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
        <div className="luxury-card animate-card-in w-full max-w-lg rounded-[32px] p-7 text-center sm:p-9">
          <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#B1975C] bg-[#FAF5E8]">
            {completionResult.flameIgnitedNow ? (
              <LuxuryFlameIcon size={56} lit className="animate-flame" />
            ) : (
              <SovereignCrownIcon size={52} />
            )}
          </div>

          <h2 className="font-luxury text-4xl font-bold text-[#102B1E]">
            {isSkipExam && activeSession.targetSectionNumber
              ? ui === 'th'
                ? `สอบผ่าน! ปลดล็อกเซกชัน ${activeSession.targetSectionNumber} แล้ว!`
                : `Passed! Section ${activeSession.targetSectionNumber} Unlocked!`
              : t(ui, 'lessonComplete')}
          </h2>

          <p className="mt-1.5 text-xs font-medium text-[#375D4B]">
            {ui === 'th' ? activeSession.lesson.titleTh : activeSession.lesson.titleEn} ·{' '}
            {t(ui, 'roundLabel')} {activeSession.roundNumber}/{activeSession.lesson.maxRounds}
          </p>

          {completionResult.flameIgnitedNow && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-[#B1975C] bg-[#FAF5E8] px-4 py-3 text-xs font-bold text-[#102B1E]">
              <LuxuryFlameIcon size={22} lit className="animate-flame" />
              <span>
                {t(ui, 'flameIgnitedBanner')} ({completionResult.newStreak} {t(ui, 'streakDays')})
              </span>
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#375D4B]">
                {t(ui, 'xpEarned')}
              </div>
              <div className="font-luxury mt-1 text-2xl font-bold text-[#B1975C]">
                +{completionResult.xpGained}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#375D4B]">
                {t(ui, 'accuracy')}
              </div>
              <div className="font-luxury mt-1 text-2xl font-bold text-[#102B1E]">
                {completionResult.accuracy}%
              </div>
            </div>

            <div className="rounded-2xl border border-[#D7C8A5] bg-[#FFFDF7] p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#B1975C]">
                {ui === 'th' ? 'คอมโบสูงสุด' : 'Best Combo'}
              </div>
              <div className="font-luxury mt-1 flex items-center justify-center gap-1 text-2xl font-bold text-amber-600">
                <Zap size={16} />
                {completionResult.bestCombo}x
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#375D4B]">
                {t(ui, 'gemsEarned')}
              </div>
              <div className="font-luxury mt-1 flex items-center justify-center gap-1 text-2xl font-bold text-[#375D4B]">
                <CrystalGemIcon size={18} />+{completionResult.gemsGained}
              </div>
            </div>
          </div>

          <div className="mt-7 space-y-3">
            {!isSkipExam && (
              <button
                onClick={() =>
                  startLessonSession({
                    ...activeSession,
                    roundNumber: nextRound,
                  })
                }
                className="emerald-button flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold"
              >
                <Repeat size={17} />
                <span>
                  {t(ui, 'repeatAgain')} ({t(ui, 'roundLabel')} {nextRound})
                </span>
              </button>
            )}

            <button
              onClick={closeLessonSession}
              className={`${isSkipExam ? 'emerald-button' : 'porcelain-button'} w-full rounded-2xl py-3 text-sm font-bold`}
            >
              {t(ui, 'backToPath')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-atelier-canvas fixed inset-0 z-50 flex flex-col">
      {/* Top Clean White Progress Header */}
      <header className="border-b border-[#E8E5D8] bg-white px-4 py-3.5 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-4">
          <button
            onClick={() => {
              recognizerRef.current?.stop();
              closeLessonSession();
            }}
            className="rounded-full border border-[#E8E5D8] bg-[#FAF9F5] p-2 text-[#375D4B] transition hover:border-[#102B1E] hover:text-[#102B1E]"
            title={t(ui, 'quitLesson')}
          >
            <X size={18} />
          </button>

          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-2 font-bold text-[#102B1E]">
                <CountryFlag countryCode={lang.countryCode} size="xs" />
                <span>{ui === 'th' ? activeSession.lesson.titleTh : activeSession.lesson.titleEn}</span>
              </span>
              <span className="font-semibold text-[#375D4B]">
                {isSkipExam
                  ? ui === 'th'
                    ? `สอบข้ามเซกชัน · ${index + 1}/${queue.length}`
                    : `Skip Exam · ${index + 1}/${queue.length}`
                  : `${t(ui, 'roundLabel')} ${activeSession.roundNumber}/${activeSession.lesson.maxRounds} (${getActiveWordCountForRound(
                      activeSession.roundNumber,
                      hydratedLesson.phrases.length
                    )}${ui === 'th' ? 'คำ' : 'w'}) · ${index + 1}/${queue.length}`}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-[#E8E5D8]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#102B1E] via-[#375D4B] to-[#B1975C] transition-all duration-500"
                style={{ width: `${Math.max(5, progressPct)}%` }}
              />
            </div>
          </div>

          {/* Live Consecutive Correct Combo Streak Pill */}
          {comboCount >= 2 && (
            <div
              key={comboCount}
              className="animate-combo-bump flex items-center gap-1 rounded-full border border-[#B1975C] bg-[#FFF4D2] px-3 py-1.5 text-xs font-extrabold text-[#102B1E] shadow-xs"
            >
              {comboCount >= 5 ? (
                <Zap size={14} className="fill-amber-500 text-amber-600" />
              ) : (
                <Flame size={14} className="fill-amber-500 text-amber-600" />
              )}
              <span>
                {comboCount}x {ui === 'th' ? 'ต่อเนื่อง!' : 'Combo!'}
              </span>
            </div>
          )}

          {/* Skip Exam 3-Mistake Shields OR Normal 10 Hearts Indicator */}
          {isSkipExam ? (
            <div className="flex items-center gap-1.5 rounded-full border border-[#B1975C] bg-[#FFF4D2] px-3 py-1.5 text-xs font-bold text-[#102B1E]">
              <Shield size={15} className="text-[#B1975C]" />
              <span>
                {ui === 'th'
                  ? `ผิดได้อีก ${Math.max(0, maxExamMistakes - examMistakes)}/${maxExamMistakes}`
                  : `${Math.max(0, maxExamMistakes - examMistakes)}/${maxExamMistakes} left`}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5">
              <RubyHeartIcon size={17} lit={state.hearts > 0} />
              <span className="text-xs font-bold text-rose-700">
                {state.hearts}/{state.maxHearts}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Main Exercise Canvas */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center overflow-y-auto px-4 py-6 sm:px-6">
        {isNewWord && (
          <div className="mb-4 flex items-center justify-center gap-2 rounded-2xl border border-[#B1975C] bg-gradient-to-r from-[#FFF6DA] via-[#FFFBF0] to-[#FFF6DA] px-4 py-2.5 text-xs font-bold text-[#102B1E] shadow-xs">
            <Sparkles size={15} className="text-[#B1975C]" />
            <span className="rounded-full bg-[#102B1E] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#F5D996]">
              {ui === 'th' ? 'คำใหม่' : 'NEW WORD'}
            </span>
            <span>
              {ui === 'th'
                ? 'นี่คือคำศัพท์ใหม่ที่ยังไม่เคยเรียน — ลองฟังเสียงและดูวิธีอ่านได้เลย!'
                : 'New vocabulary you haven’t learned yet — tap to hear & explore!'}
            </span>
          </div>
        )}

        {currentExercise?.isRetry && (
          <div className="mb-4 flex items-center justify-center gap-2 rounded-2xl border border-[#B1975C] bg-[#FAF5E8] px-4 py-2 text-xs font-bold text-[#102B1E]">
            <RotateCcw size={14} className="text-[#B1975C]" />
            <span>{t(ui, 'retryBanner')}</span>
          </div>
        )}

        {/* === MODE 1: LISTEN & TAP WORDS === */}
        {currentExercise?.type === 'listen-tap' && (
          <div key={currentExercise.id} className="luxury-card animate-card-in rounded-3xl p-6 sm:p-8">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <AcousticWaveIcon size={26} />
                <span className="text-xs font-bold uppercase tracking-wider text-[#102B1E]">
                  {t(ui, 'listenTapTitle')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="porcelain-button inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold"
              >
                <Eye size={13} className="text-[#375D4B]" />
                <span>{ui === 'th' ? 'คำใบ้ความหมาย' : 'Hint'}</span>
              </button>
            </div>

            {/* Native Audio Stage */}
            <div className="mb-5 flex flex-col items-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-5">
              <div className="mb-3 flex h-9 items-center gap-1.5">
                {[0.3, 0.7, 1, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7].map((h, i) => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full bg-[#102B1E] transition-all ${
                      isSpeakingAudio ? 'sound-bar' : 'opacity-25'
                    }`}
                    style={{
                      height: `${Math.round(h * 32)}px`,
                      animationDelay: `${i * 0.08}s`,
                    }}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, false)}
                  className="emerald-button flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold"
                >
                  <CountryFlag countryCode={lang.countryCode} size="xs" />
                  <Volume2 size={16} />
                  <span>{t(ui, 'listenNormal')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, true)}
                  className="porcelain-button flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold"
                >
                  <Snail size={15} className="text-[#B1975C]" />
                  <span>{t(ui, 'listenSlow')}</span>
                </button>
              </div>

              {showHint && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#D7C8A5] bg-white px-4 py-2 text-xs text-[#102B1E]">
                  <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
                  <span className="font-semibold">{localizedMeaning}</span>
                  {phraseReadingGuide && (
                    <span className="rounded-full bg-[#FFF4D2] px-2 py-0.5 font-bold text-[#102B1E]">
                      {phraseReadingGuide.label}: {phraseReadingGuide.reading}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => playLearnerExplanationAudio(localizedMeaning)}
                    className="rounded-full bg-[#FAF9F5] p-1 text-[#375D4B] hover:bg-[#E8E5D8]"
                    title={t(ui, 'listenExplanation')}
                  >
                    <Volume2 size={13} />
                  </button>
                </div>
              )}
            </div>

            {/* Answer Tray */}
            <div className="mb-5 min-h-[76px] rounded-2xl border-2 border-dashed border-[#D7C8A5] bg-[#FAF9F5] p-3.5">
              {selectedTiles.length === 0 ? (
                <div className="flex h-12 items-center justify-center text-xs font-medium text-[#375D4B]/70">
                  {t(ui, 'tapWordsHint')}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedTiles.map((tile, tIdx) => {
                    const isCircled = softWarningIndices.includes(tIdx);
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => handleRemoveTile(tile)}
                        className={`relative rounded-xl px-3.5 py-2 text-sm font-bold shadow-sm transition ${
                          isCircled
                            ? 'animate-gentle-shake border-2 border-amber-500 bg-amber-50 text-amber-950 ring-4 ring-amber-400/35'
                            : 'animate-tile-pop bg-[#102B1E] text-white hover:bg-[#375D4B]'
                        }`}
                      >
                        {tile.word}
                        {isCircled && (
                          <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-white">
                            !
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {softWarningMessage && (
              <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-center text-xs font-bold text-amber-900">
                ⚠️ {softWarningMessage}
              </div>
            )}

            {/* Word Bank — Tap word to place it; tap small (i) icon to see its meaning! */}
            <div className="flex flex-wrap justify-center gap-2.5">
              {bankTiles.map((tile) => (
                <div key={tile.id} className="inline-flex items-center overflow-hidden rounded-xl border border-[#D7C8A5] bg-white shadow-xs">
                  <button
                    type="button"
                    onClick={() => handleSelectTile(tile)}
                    className="px-3.5 py-2 text-sm font-bold text-[#102B1E] transition hover:bg-[#FAF9F5]"
                  >
                    {tile.word}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInspectWord(tile.word)}
                    title={t(ui, 'tapWordInfo')}
                    className="border-l border-[#E8E5D8] bg-[#FAF9F5] px-2 py-2.5 text-[#B1975C] transition hover:bg-[#E8E5D8] hover:text-[#102B1E]"
                  >
                    <Info size={13} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-3 text-center text-[11px] text-[#375D4B]/75">
              💡 {t(ui, 'tapWordInfo')}
            </div>

            {renderWordLookupCard()}
          </div>
        )}

        {/* === MODE 2: SPEAK AFTER ME === */}
        {currentExercise?.type === 'speak-repeat' && (
          <div key={currentExercise.id} className="luxury-card animate-card-in rounded-3xl p-6 text-center sm:p-8">
            <div className="mb-4 flex items-center justify-center gap-2">
              <GildedMicIcon size={25} />
              <span className="text-xs font-bold uppercase tracking-wider text-[#102B1E]">
                {t(ui, 'speakRepeatTitle')}
              </span>
            </div>

            {/* Target Phrase Showcase with Tap-to-Translate Words */}
            <div className="mb-5 rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-5">
              <div className="mb-2 text-[11px] font-semibold text-[#B1975C]">
                {t(ui, 'tapWordInfo')}
              </div>

              {renderInteractiveTokens(currentExercise.phrase.tokens)}

              {renderReadingGuidePill()}

              <div className="mt-2.5 flex justify-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E8E5D8] bg-white px-3.5 py-1 text-xs font-semibold text-[#102B1E]">
                <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
                <span>{localizedMeaning}</span>
                <button
                  type="button"
                  onClick={() => playLearnerExplanationAudio(localizedMeaning)}
                  className="text-[#375D4B] hover:text-[#102B1E]"
                  title={t(ui, 'listenExplanation')}
                >
                  <Volume2 size={13} />
                </button>
              </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, false)}
                  className="emerald-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <CountryFlag countryCode={lang.countryCode} size="xs" />
                  <Volume2 size={15} />
                  <span>{t(ui, 'listenNormal')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, true)}
                  className="porcelain-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                >
                  <Snail size={15} className="text-[#B1975C]" />
                  <span>{t(ui, 'listenSlow')}</span>
                </button>
              </div>

              {renderWordLookupCard()}
            </div>

            {/* Microphone Orb */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                disabled={feedback !== 'idle'}
                onClick={handleToggleMic}
                className={`relative flex h-22 w-22 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                  isRecording
                    ? 'scale-105 border-rose-400 bg-rose-600 text-white shadow-[0_0_32px_rgba(225,29,72,0.4)]'
                    : 'border-[#B1975C] bg-[#102B1E] text-white shadow-lg hover:scale-105 hover:bg-[#375D4B]'
                }`}
              >
                {isRecording && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-rose-400/35" />
                )}
                {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
              </button>

              <div className="mt-2.5 text-xs font-bold text-[#102B1E]">
                {isRecording ? t(ui, 'listeningNow') : t(ui, 'tapToSpeak')}
              </div>

              {transcript && (
                <div className="mt-4 w-full rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3.5">
                  <div className="text-[11px] text-[#375D4B]">{t(ui, 'speakHeard')}:</div>
                  <div className="mt-0.5 text-sm font-bold text-[#102B1E]">“{transcript}”</div>
                  {pronScore !== null && (
                    <div className="mt-2 flex items-center justify-center gap-2 text-xs">
                      <span className="text-[#375D4B]">{t(ui, 'pronunciationScore')}:</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          pronScore >= 52
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {pronScore}%
                      </span>
                    </div>
                  )}
                </div>
              )}

              {micError && (
                <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                  {micError}
                </div>
              )}

              {feedback === 'idle' && (
                <button
                  type="button"
                  onClick={handleSelfCheckSpeak}
                  className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#375D4B] underline decoration-[#B1975C] underline-offset-4 transition hover:text-[#102B1E]"
                >
                  <Sparkles size={13} className="text-[#B1975C]" />
                  <span>{t(ui, 'micFallbackBtn')}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* === MODE 3: LISTEN & CHOOSE MEANING === */}
        {currentExercise?.type === 'listen-choice' && (
          <div key={currentExercise.id} className="luxury-card animate-card-in rounded-3xl p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-2.5">
              <AcousticWaveIcon size={26} />
              <span className="text-xs font-bold uppercase tracking-wider text-[#102B1E]">
                {t(ui, 'listenChoiceTitle')}
              </span>
            </div>

            <div className="mb-5 flex flex-col items-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-5 text-center">
              <div className="mb-2 text-[11px] font-semibold text-[#B1975C]">
                {t(ui, 'tapWordInfo')}
              </div>

              {renderInteractiveTokens(currentExercise.phrase.tokens)}

              {renderReadingGuidePill()}

              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, false)}
                  className="emerald-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <CountryFlag countryCode={lang.countryCode} size="xs" />
                  <Volume2 size={15} />
                  <span>{t(ui, 'listenNormal')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, true)}
                  className="porcelain-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                >
                  <Snail size={15} className="text-[#B1975C]" />
                  <span>{t(ui, 'listenSlow')}</span>
                </button>
              </div>

              <div className="w-full">{renderWordLookupCard()}</div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentExercise.choices?.map((choice) => {
                const selected = chosenOptionId === choice.id;
                const displayChoice = translatedChoices[choice.id] || choice.text;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={feedback !== 'idle'}
                    onClick={() => {
                      playTileClick(state.soundEnabled);
                      setChosenOptionId(choice.id);
                    }}
                    className={`rounded-2xl border p-4 text-left text-sm font-semibold transition ${
                      selected
                        ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-md'
                        : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                    }`}
                  >
                    {displayChoice}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* === MODE 4: MATCH PAIRS === */}
        {currentExercise?.type === 'match-pairs' && (
          <div key={currentExercise.id} className="luxury-card animate-card-in rounded-3xl p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-2.5">
              <Sparkles size={20} className="text-[#B1975C]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#102B1E]">
                {t(ui, 'matchPairsTitle')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-2.5">
                {leftPairs.map((item) => {
                  const matched = matchedIds.includes(item.id);
                  const active = selectedLeft === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handleSelectLeftPair(item.id, item.text)}
                      className={`w-full rounded-2xl border p-3.5 text-left transition ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700/60'
                          : active
                            ? 'border-[#102B1E] bg-[#102B1E] text-white'
                            : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                      }`}
                    >
                      <div className="text-sm font-bold">{item.text}</div>
                      {item.rom && (
                        <div className={`mt-0.5 text-[11px] ${active ? 'text-[#D7C8A5]' : 'text-[#375D4B]'}`}>
                          {item.rom}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                {rightPairs.map((item) => {
                  const matched = matchedIds.includes(item.id);
                  const err = pairFlashError === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handleSelectRightPair(item.id)}
                      className={`w-full rounded-2xl border p-3.5 text-left text-sm font-semibold transition ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700/60'
                          : err
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                      }`}
                    >
                      {item.text}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {/* === MODE 5: DOTTED-LINE + FREEHAND CHARACTER TRACING === */}
        {currentExercise?.type === 'trace-script' && currentExercise.traceChar && (
          <CharacterTracer
            traceChar={currentExercise.traceChar}
            ttsCode={lang.ttsCode}
            countryCode={lang.countryCode}
            langCode={lang.code}
            uiLang={ui}
            soundEnabled={state.soundEnabled}
            disabled={feedback !== 'idle'}
            onComplete={() => {
              recordCorrect();
            }}
          />
        )}
      </main>

      {/* Bottom Action & Feedback Dock */}
      <footer
        className={`border-t px-4 py-4 transition-colors sm:px-6 ${
          feedback === 'correct'
            ? 'border-emerald-200 bg-[#EEF5F1]'
            : feedback === 'wrong'
              ? 'border-rose-200 bg-rose-50'
              : 'border-[#E8E5D8] bg-white'
        }`}
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {feedback === 'idle' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  queueRetry(currentExercise);
                  setIndex((i) => i + 1);
                }}
                className="text-xs font-bold text-[#375D4B] transition hover:text-[#102B1E]"
              >
                {t(ui, 'skipBtn')}
              </button>

              {currentExercise?.type !== 'speak-repeat' &&
                currentExercise?.type !== 'match-pairs' &&
                currentExercise?.type !== 'trace-script' && (
                  <button
                    type="button"
                    disabled={!canCheck}
                    onClick={handleCheck}
                    className="emerald-button rounded-2xl px-8 py-3 text-sm font-bold disabled:opacity-40"
                  >
                    {t(ui, 'checkAnswer')}
                  </button>
                )}
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                {feedback === 'correct' ? (
                  <CheckCircle2 size={25} className="shrink-0 text-[#375D4B]" />
                ) : (
                  <XCircle size={25} className="shrink-0 text-rose-600" />
                )}
                <div>
                  <div
                    className={`flex flex-wrap items-center gap-2 text-sm font-bold ${
                      feedback === 'correct' ? 'text-[#102B1E]' : 'text-rose-800'
                    }`}
                  >
                    <span>
                      {feedback === 'correct' ? t(ui, 'correctTitle') : t(ui, 'wrongTitle')}
                    </span>
                    {feedback === 'correct' && comboCount >= 2 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4D2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#102B1E] border border-[#B1975C]">
                        🔥 {ui === 'th' ? `ตอบถูกต่อเนื่อง ${comboCount} ข้อติด!` : `${comboCount} in a row!`}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-[#375D4B]">
                    {feedback === 'wrong' && (
                      <span className="mr-1 font-medium">{t(ui, 'correctAnswerLabel')}</span>
                    )}
                    <span className="font-bold text-[#102B1E]">{currentExercise.phrase.target}</span>
                    {phraseReadingGuide && (
                      <span className="ml-1.5 font-semibold text-[#B1975C]">
                        ({phraseReadingGuide.reading})
                      </span>
                    )}
                    <span className="ml-2">— {localizedMeaning}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleContinue}
                className={`rounded-2xl px-8 py-3 text-sm font-bold text-white transition ${
                  feedback === 'correct'
                    ? 'bg-[#102B1E] hover:bg-[#375D4B]'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {t(ui, 'continueBtn')}
              </button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
};
