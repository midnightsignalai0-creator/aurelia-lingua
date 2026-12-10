import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  Flame,
  Info,
  Loader2,
  MessageCircle,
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
  hydrateDialogueItem,
  hydrateLessonPhrases,
} from '../data/curriculum';
import { t } from '../data/i18n';
import { getLanguageByCode, getNativeLearnerOption } from '../data/worldLanguages';
import type { ActiveLessonSession, DialogueQAItem, ExerciseItem, UILang } from '../types';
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
  translateBatchViaGoogle,
  translateViaGoogle,
} from '../utils/audio';
import { getLocalizedReadingGuide } from '../utils/pronunciationGuide';
import { getScriptBreakdown } from '../utils/scriptBreakdown';
import {
  gradeDialogueReply,
  gradeListenTap,
  gradeSpokenAnswer,
} from '../utils/contextGrader';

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

function getSoftWarningText(
  ui: UILang,
  reason?: string
): string {
  if (reason === 'need-keyword') {
    if (ui === 'th') return 'ลองเพิ่มคำสำคัญที่ตอบตรงคำถามอีกนิด (ยังไม่เสียหัวใจ)';
    if (ui === 'zh-CN') return '请再补充一个能回答问题的关键词（不扣爱心）';
    if (ui === 'ko') return '질문에 맞는 핵심 단어를 하나 더 골라 보세요 (하트 차감 없음)';
    if (ui === 'ja') return '質問に合うキーワードをもう1つ選んでみましょう（ハート減少なし）';
    return 'Add a key word that directly answers the question! (No heart lost)';
  }
  if (reason === 'negation-mismatch') {
    if (ui === 'th') return 'ระวังคำปฏิเสธ (เช่น ไม่ / not) — ลองเช็กอีกครั้ง (ยังไม่เสียหัวใจ)';
    if (ui === 'zh-CN') return '注意否定词（如 不 / 没）— 请再检查一下（不扣爱心）';
    if (ui === 'ko') return '부정 표현에 주의해서 다시 확인해 보세요 (하트 차감 없음)';
    if (ui === 'ja') return '否定の言葉に注意して見直してみましょう（ハート減少なし）';
    return 'Watch out for negation (e.g. not / no) — try adjusting! (No heart lost)';
  }
  if (ui === 'th') return 'ยังไม่ตรงบริบท — ดูคำที่วงสีทองไว้ แตะแก้แล้วลองใหม่ (ยังไม่เสียหัวใจ)';
  if (ui === 'zh-CN') return '语境还差一点 — 请调整金色圈出的词再试一次（不扣爱心）';
  if (ui === 'ko') return '조금만 더 — 표시된 단어를 수정해 다시 시도해 보세요 (하트 차감 없음)';
  if (ui === 'ja') return 'もう少し — 枠の単語を入れ替えて再挑戦！（ハート減少なし）';
  return 'Not quite in context — adjust the circled word(s) and try again! (No heart lost)';
}

function getExamPassHeadline(
  ui: UILang,
  isUnit: boolean,
  secNum?: number,
  unitNum?: number
): string {
  if (isUnit && unitNum) {
    if (ui === 'th') return `สอบผ่าน! ปลดล็อกยูนิต ${unitNum} แล้ว!`;
    if (ui === 'zh-CN') return `通过！已解锁第 ${unitNum} 单元！`;
    if (ui === 'ko') return `합격! 유닛 ${unitNum} 잠금 해제!`;
    if (ui === 'ja') return `合格！ユニット ${unitNum} を解放しました！`;
    return `Passed! Unit ${unitNum} Unlocked!`;
  }
  if (secNum) {
    if (ui === 'th') return `สอบผ่าน! ปลดล็อกเซกชัน ${secNum} แล้ว!`;
    if (ui === 'zh-CN') return `通过！已解锁第 ${secNum} 阶段！`;
    if (ui === 'ko') return `합격! 섹션 ${secNum} 잠금 해제!`;
    if (ui === 'ja') return `合格！セクション ${secNum} を解放しました！`;
    return `Passed! Section ${secNum} Unlocked!`;
  }
  return t(ui, 'lessonComplete');
}

function parseTrailingNumber(raw?: string): number | undefined {
  if (!raw) return undefined;
  const m = raw.match(/(\d+)$/);
  return m ? Number(m[1]) : undefined;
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
    unlockUnitViaExam,
    markPhraseLearned,
  } = useApp();

  const ui = state.uiLang;
  const nativeProfile = getNativeLearnerOption(ui);
  const lang = getLanguageByCode(activeSession.languageCode);

  const isSkipExam = Boolean(activeSession.isSkipExam);
  const isUnitSkipExam = Boolean(activeSession.isUnitSkipExam);
  const maxExamMistakes = activeSession.maxExamMistakes ?? 3;

  // Lock page & html scrolling while inside a lesson so mobile users NEVER bounce/scroll the background!
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;

    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
    };
  }, []);

  const [hydratedLesson, setHydratedLesson] = useState(activeSession.lesson);
  const [isHydrating, setIsHydrating] = useState(Boolean(activeSession.lesson.needsTranslation));
  const [examMistakes, setExamMistakes] = useState(0);
  const [examFailed, setExamFailed] = useState(false);

  // Hydrate dynamic unit seed phrases via Google Translate batch call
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

  const initialQueue = useMemo(() => {
    if (isHydrating) return [];
    return buildExercisesForLesson(
      hydratedLesson,
      isSkipExam ? 4 : activeSession.roundNumber,
      ui,
      activeSession.modeFilter ?? 'all',
      activeSession.languageCode
    );
  }, [
    isHydrating,
    hydratedLesson,
    isSkipExam,
    activeSession.roundNumber,
    activeSession.modeFilter,
    activeSession.languageCode,
    ui,
  ]);

  const [queue, setQueue] = useState<ExerciseItem[]>(initialQueue);
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  // Per-exercise states
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showScriptChips, setShowScriptChips] = useState(true);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedbackQuality, setFeedbackQuality] = useState<'exact' | 'context'>('exact');
  const [localizedMeaning, setLocalizedMeaning] = useState('');
  const [translatedChoices, setTranslatedChoices] = useState<Record<string, string>>({});
  const [isTranslatingChoices, setIsTranslatingChoices] = useState(false);

  // Word-Tile Q&A Dialogue state (individual selectable words — NOT whole sentences!)
  const [activeDialogue, setActiveDialogue] = useState<DialogueQAItem | null>(null);
  const [dialogueUiMeta, setDialogueUiMeta] = useState<{
    situation: string;
    questionMeaning: string;
    replyMeaning: string;
  } | null>(null);
  const [dialogueBankTiles, setDialogueBankTiles] = useState<BankTile[]>([]);
  const [dialogueSelectedTiles, setDialogueSelectedTiles] = useState<BankTile[]>([]);
  const [isHydratingDialogue, setIsHydratingDialogue] = useState(false);

  // Tap-to-translate word popover
  const [wordLookup, setWordLookup] = useState<WordLookupState | null>(null);

  // Listen-Tap state + Forgiving "Almost There" Word-Ring Warning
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

  const isNewWord = Boolean(
    currentExercise &&
      !isSkipExam &&
      !currentExercise.isRetry &&
      currentExercise.type !== 'match-pairs' &&
      currentExercise.type !== 'trace-script' &&
      currentExercise.type !== 'dialogue-qa' &&
      !state.learnedPhraseIds[currentExercise.phrase.id]
  );

  const phraseReadingGuide = currentExercise
    ? getLocalizedReadingGuide(
        currentExercise.phrase.target,
        currentExercise.phrase.romanization,
        ui,
        lang.code
      )
    : null;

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

  const recordCorrect = (quality: 'exact' | 'context' = 'exact') => {
    setAttemptsCount((a) => a + 1);
    setCorrectCount((c) => c + 1);
    setComboCount((prev) => {
      const next = prev + 1;
      setMaxCombo((m) => Math.max(m, next));
      return next;
    });
    setFeedbackQuality(quality);
    setFeedback('correct');
    playCorrectChime(state.soundEnabled);
  };

  const recordWrong = (ex: ExerciseItem) => {
    setAttemptsCount((a) => a + 1);
    setComboCount(0);
    setFeedbackQuality('exact');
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

  // Authentic Native Audio Playback
  const playNativeAudio = (text: string, slow = false) => {
    speakNativePhrase(
      text,
      lang.ttsCode,
      slow,
      () => setIsSpeakingAudio(true),
      () => setIsSpeakingAudio(false)
    );
  };

  // Optional Explanation Audio in Learner's Own Accent
  const playLearnerExplanationAudio = (text: string) => {
    speakNativePhrase(text, nativeProfile.ttsCode, false);
  };

  // Tap ANY word to hear authentic native pronunciation & see meaning in learner's language
  const handleInspectWord = async (word: string) => {
    const clean = word.replace(/^[¿¡.,!?;:"'()]+|[.,!?;:"'()？。！]+$/g, '').trim();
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

  const choicesSignature =
    currentExercise?.choices?.map((c) => `${c.id}:${c.text}`).join('|') ?? '';
  const pairsSignature =
    currentExercise?.pairs?.map((p) => `${p.id}:${p.meaning}`).join('|') ?? '';

  // Setup each exercise & batch-translate meanings cleanly for non-TH/EN learners
  useEffect(() => {
    if (!currentExercise || completionResult || isHydrating) return;
    setFeedback('idle');
    setFeedbackQuality('exact');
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
    setIsTranslatingChoices(false);
    setIsHydratingDialogue(false);
    setTranslatedChoices({});
    recognizerRef.current?.stop();

    const baseMeaning =
      ui === 'th' ? currentExercise.phrase.meaningTh : currentExercise.phrase.meaningEn;
    setLocalizedMeaning(baseMeaning);

    let cancelled = false;

    // 1. Listen-Choice & general meaning batch translation
    if (ui !== 'th' && ui !== 'en' && currentExercise.type !== 'trace-script') {
      if (currentExercise.type === 'listen-choice' && currentExercise.choices) {
        setIsTranslatingChoices(true);
        const batchInputs = [
          currentExercise.phrase.meaningEn,
          ...currentExercise.choices.map((c) => c.text),
        ];
        translateBatchViaGoogle(batchInputs, 'en', nativeProfile.ttsCode).then((out) => {
          if (cancelled) return;
          if (out[0]) setLocalizedMeaning(out[0]);
          const map: Record<string, string> = {};
          currentExercise.choices?.forEach((c, idx) => {
            map[c.id] = out[idx + 1] || c.text;
          });
          setTranslatedChoices(map);
          setIsTranslatingChoices(false);
        });
      } else {
        translateViaGoogle(currentExercise.phrase.meaningEn, 'en', nativeProfile.ttsCode).then(
          (res) => {
            if (!cancelled && res.translatedText) setLocalizedMeaning(res.translatedText);
          }
        );
      }
    }

    // 2. Listen-Tap setup
    if (currentExercise.type === 'listen-tap' && currentExercise.wordBank) {
      setBankTiles(
        currentExercise.wordBank.map((word, idx) => ({ id: `${idx}-${word}`, word }))
      );
      setSelectedTiles([]);
    }

    // 3. Match-Pairs setup with single-batch translation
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
        setIsTranslatingChoices(true);
        translateBatchViaGoogle(
          shuffledRight.map((r) => r.text),
          'en',
          nativeProfile.ttsCode
        ).then((out) => {
          if (cancelled) return;
          setRightPairs(
            shuffledRight.map((item, idx) => ({
              id: item.id,
              text: out[idx] || item.text,
            }))
          );
          setIsTranslatingChoices(false);
        });
      }
    }

    // 4. Word-Tile Q&A Dialogue setup + target hydration & UI localization
    if (currentExercise.type === 'dialogue-qa' && currentExercise.dialogue) {
      const rawDlg = currentExercise.dialogue;
      setActiveDialogue(rawDlg);
      setDialogueSelectedTiles([]);

      const initialWords =
        rawDlg.wordBank && rawDlg.wordBank.length > 0
          ? rawDlg.wordBank
          : [...rawDlg.replyTokens, ...rawDlg.bonusTokens, ...rawDlg.distractorTokens];
      setDialogueBankTiles(
        rawDlg.needsTranslation
          ? []
          : initialWords.map((word, idx) => ({ id: `d-${idx}-${word}`, word }))
      );

      setDialogueUiMeta({
        situation: ui === 'th' ? rawDlg.situationTh : rawDlg.situationEn,
        questionMeaning: ui === 'th' ? rawDlg.questionTh : rawDlg.questionEn,
        replyMeaning: ui === 'th' ? rawDlg.replyMeaningTh : rawDlg.replyMeaningEn,
      });

      const runDialoguePrep = async () => {
        let readyDlg = rawDlg;
        if (rawDlg.needsTranslation) {
          setIsHydratingDialogue(true);
          readyDlg = await hydrateDialogueItem(rawDlg, lang.code);
          if (!cancelled) {
            setActiveDialogue(readyDlg);
            const bank = readyDlg.wordBank ?? [
              ...readyDlg.replyTokens,
              ...readyDlg.bonusTokens,
              ...readyDlg.distractorTokens,
            ];
            setDialogueBankTiles(bank.map((word, idx) => ({ id: `d-${idx}-${word}`, word })));
            setIsHydratingDialogue(false);
          }
        }

        if (ui !== 'th' && ui !== 'en') {
          const batch = [rawDlg.situationEn, rawDlg.questionEn, rawDlg.replyMeaningEn];
          const translated = await translateBatchViaGoogle(batch, 'en', nativeProfile.ttsCode);
          if (!cancelled) {
            setDialogueUiMeta({
              situation: translated[0] || rawDlg.situationEn,
              questionMeaning: translated[1] || rawDlg.questionEn,
              replyMeaning: translated[2] || rawDlg.replyMeaningEn,
            });
          }
        }

        if (!cancelled) {
          playNativeAudio(readyDlg.questionTarget, false);
        }
      };

      const timer = setTimeout(() => {
        runDialoguePrep();
      }, 180);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    } else {
      setActiveDialogue(null);
      setDialogueUiMeta(null);
      setDialogueBankTiles([]);
      setDialogueSelectedTiles([]);
    }

    // Auto-play authentic native voice
    if (
      currentExercise.type === 'listen-tap' ||
      currentExercise.type === 'listen-choice' ||
      currentExercise.type === 'speak-repeat'
    ) {
      const timer = setTimeout(() => {
        playNativeAudio(currentExercise.phrase.target, false);
      }, 240);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [
    index,
    currentExercise?.id,
    choicesSignature,
    pairsSignature,
    isHydrating,
    completionResult,
    ui,
  ]);

  // Listen-Tap tile handlers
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

  // Dialogue Q&A word-tile handlers
  const handleSelectDialogueTile = (tile: BankTile) => {
    if (feedback !== 'idle') return;
    playTileClick(state.soundEnabled);
    playNativeAudio(tile.word, false);
    setSoftWarningIndices([]);
    setSoftWarningMessage(null);
    setDialogueBankTiles((prev) => prev.filter((tItem) => tItem.id !== tile.id));
    setDialogueSelectedTiles((prev) => [...prev, tile]);
  };

  const handleRemoveDialogueTile = (tile: BankTile) => {
    if (feedback !== 'idle') return;
    playTileClick(state.soundEnabled);
    setSoftWarningIndices([]);
    setSoftWarningMessage(null);
    setDialogueSelectedTiles((prev) => prev.filter((tItem) => tItem.id !== tile.id));
    setDialogueBankTiles((prev) => [...prev, tile]);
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
        const verdict = gradeSpokenAnswer(
          finalText,
          currentExercise.phrase.target,
          currentExercise.phrase.romanization,
          score
        );
        if (verdict === 'exact' || verdict === 'context') {
          recordCorrect(verdict);
        } else {
          recordWrong(currentExercise);
        }
      },
      onError: () => {
        setIsRecording(false);
        setMicError(t(ui, 'micUnsupported'));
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
    recordCorrect('exact');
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
        recordCorrect('exact');
      }
    } else {
      playWrongChime(state.soundEnabled);
      setPairFlashError(id);
      setTimeout(() => setPairFlashError(null), 450);
      setSelectedLeft(null);
    }
  };

  const handleCheck = () => {
    if (!currentExercise || feedback !== 'idle') return;

    if (currentExercise.type === 'listen-tap') {
      const userWords = selectedTiles.map((s) => s.word);
      const res = gradeListenTap(userWords, currentExercise.phrase.tokens);

      if (res.status === 'exact' || res.status === 'context') {
        setSoftWarningIndices([]);
        setSoftWarningMessage(null);
        recordCorrect(res.status);
        return;
      }

      if (res.status === 'soft-warn' && !usedSoftWarning && !isSkipExam) {
        setUsedSoftWarning(true);
        setSoftWarningIndices(res.wrongIndices);
        setSoftWarningMessage(getSoftWarningText(ui, res.reason));
        playTileClick(state.soundEnabled);
        return;
      }

      setSoftWarningIndices([]);
      setSoftWarningMessage(null);
      recordWrong(currentExercise);
    } else if (currentExercise.type === 'listen-choice') {
      const chosen = currentExercise.choices?.find((c) => c.id === chosenOptionId);
      if (chosen?.isCorrect) {
        recordCorrect('exact');
      } else {
        recordWrong(currentExercise);
      }
    } else if (currentExercise.type === 'dialogue-qa' && activeDialogue) {
      const userWords = dialogueSelectedTiles.map((s) => s.word);
      const res = gradeDialogueReply(userWords, activeDialogue);

      if (res.status === 'exact' || res.status === 'context') {
        setSoftWarningIndices([]);
        setSoftWarningMessage(null);
        recordCorrect(res.status);
        return;
      }

      if (res.status === 'soft-warn' && !usedSoftWarning && !isSkipExam) {
        setUsedSoftWarning(true);
        setSoftWarningIndices(res.wrongIndices);
        setSoftWarningMessage(getSoftWarningText(ui, res.reason));
        playTileClick(state.soundEnabled);
        return;
      }

      setSoftWarningIndices([]);
      setSoftWarningMessage(null);
      recordWrong(currentExercise);
    }
  };

  const handleContinue = () => {
    if (feedback === 'correct' && currentExercise) {
      markPhraseLearned(currentExercise.phrase.id);
    }

    if (index + 1 >= queue.length) {
      const accuracy = Math.max(
        60,
        Math.round((correctCount / Math.max(1, attemptsCount)) * 100)
      );

      // Unit Skip Placement Exam passed!
      if (
        isUnitSkipExam &&
        activeSession.targetSectionNumber &&
        activeSession.targetUnitNumber
      ) {
        const reward = unlockUnitViaExam(
          activeSession.languageCode,
          activeSession.targetSectionNumber,
          activeSession.targetUnitNumber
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

      // Section Skip Placement Exam passed!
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
        sectionNumber: parseTrailingNumber(activeSession.sectionId),
        unitNumber: parseTrailingNumber(activeSession.unitId),
        isUnitFinalLesson: Boolean(activeSession.lesson.isSectionReview),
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
    (currentExercise?.type === 'listen-choice' && chosenOptionId !== null) ||
    (currentExercise?.type === 'dialogue-qa' &&
      !isHydratingDialogue &&
      dialogueSelectedTiles.length > 0);

  const progressPct = Math.round(
    ((index + (feedback !== 'idle' ? 1 : 0)) / Math.max(1, queue.length)) * 100
  );

  // Clean compact single-line header title
  const headerTitle = isUnitSkipExam
    ? `${t(ui, 'skipExamTag')} · U${activeSession.targetUnitNumber}`
    : isSkipExam
      ? `${t(ui, 'skipExamTag')} · S${activeSession.targetSectionNumber}`
      : currentExercise?.type === 'trace-script'
        ? `${lang.script}`
        : ui === 'th'
          ? activeSession.lesson.titleTh
          : activeSession.lesson.titleEn;

  // Compact 4-bar visual Phase Pill inside the exercise card header (zero extra vertical rows!)
  const renderPhasePill = () => {
    const p =
      currentExercise?.phase ??
      (currentExercise?.type === 'listen-choice'
        ? 1
        : currentExercise?.type === 'match-pairs'
          ? 2
          : currentExercise?.type === 'listen-tap'
            ? 3
            : 4);
    const labelKey =
      p === 1 ? 'phase1Tag' : p === 2 ? 'phase2Tag' : p === 3 ? 'phase3Tag' : 'phase4Tag';
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#D7C8A5] bg-[#FFFDF7] px-2 py-0.5 text-[10px] font-bold text-[#102B1E]">
        <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={`w-[3px] rounded-xs transition-colors ${
                step <= p
                  ? p === 4
                    ? 'bg-[#B1975C]'
                    : 'bg-[#102B1E]'
                  : 'bg-[#E8E5D8]'
              }`}
              style={{ height: `${5 + step * 2}px` }}
            />
          ))}
        </span>
        <span className="whitespace-nowrap">{t(ui, labelKey)}</span>
      </span>
    );
  };

  // Compact clickable word tokens row
  const renderInteractiveTokens = (tokens: string[], small = false) => (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
      {tokens.map((tok, i) => {
        const cleanTok = tok.replace(/^[¿¡.,!?;:"'()]+|[.,!?;:"'()？。！]+$/g, '').trim();
        const isActive = wordLookup?.word === cleanTok;
        return (
          <button
            key={`${tok}-${i}`}
            type="button"
            onClick={() => handleInspectWord(tok)}
            className={`rounded-xl border font-luxury font-bold transition ${
              small
                ? 'px-2.5 py-1 text-base sm:px-3 sm:text-lg'
                : 'px-2.5 py-1 text-lg sm:px-3 sm:py-1.5 sm:text-2xl'
            } ${
              isActive
                ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-sm'
                : isNewWord
                  ? 'border-[#B1975C] bg-[#FFF4D2] text-[#102B1E] shadow-[0_0_0_2px_rgba(177,151,92,0.18)] hover:bg-[#FCEBB8]'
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

  // Compact Localized Reading Pill
  const renderReadingGuidePill = (targetText?: string, rom?: string) => {
    const guide = targetText
      ? getLocalizedReadingGuide(targetText, rom, ui, lang.code)
      : phraseReadingGuide;
    if (!guide) return null;
    const rawRom = rom ?? currentExercise?.phrase.romanization;
    return (
      <div className="mt-1.5 inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-[#D7C8A5] bg-[#FFFDF7] px-2.5 py-0.5 text-[11px] sm:mt-2 sm:px-3 sm:py-1 sm:text-xs">
        <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
        <span className="font-semibold text-[#B1975C]">{guide.label}:</span>
        <span className="font-bold text-[#102B1E]">{guide.reading}</span>
        {rawRom && rawRom !== guide.reading && (
          <span className="hidden text-[10px] italic text-[#375D4B]/80 sm:inline">({rawRom})</span>
        )}
      </div>
    );
  };

  // Inline tappable per-character reading chips ONLY for hard-to-read non-Latin scripts!
  // Teaches how to read Hiragana/Hangul/Hanzi/Cyrillic/Arabic naturally INSIDE real vocabulary words.
  const renderScriptBreakdownStrip = (text: string, allowGloss: boolean) => {
    if (!lang.complexScript || !showScriptChips) return null;
    const chips = getScriptBreakdown(text, lang.code, ui, 7);
    if (chips.length === 0) return null;
    return (
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
        {chips.map((c, idx) => (
          <button
            key={`${c.char}-${idx}`}
            type="button"
            onClick={() => playNativeAudio(c.char, true)}
            className="inline-flex flex-col items-center rounded-lg border border-[#E8E5D8] bg-white px-2 py-0.5 leading-tight transition hover:border-[#B1975C] hover:bg-[#FFFDF7]"
            title={`${c.char} (${c.reading})`}
          >
            <span className="text-xs font-bold text-[#102B1E]">{c.char}</span>
            <span className="text-[9px] font-semibold text-[#B1975C]">{c.reading}</span>
            {allowGloss && c.gloss && (
              <span className="text-[8px] text-[#375D4B]">{c.gloss}</span>
            )}
          </button>
        ))}
      </div>
    );
  };

  // Compact Tap-to-Translate Meaning Bar (clean luxury icon, ZERO emoji!)
  const renderWordLookupCard = () => {
    if (!wordLookup) return null;
    const lookupReading = getLocalizedReadingGuide(
      wordLookup.word,
      wordLookup.romanization || undefined,
      ui,
      lang.code
    );
    return (
      <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl border border-[#B1975C] bg-white px-3 py-1.5 text-left shadow-sm">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#102B1E] text-[#D7C8A5]">
            <BookOpen size={13} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-bold text-[#102B1E]">{wordLookup.word}</span>
              {lookupReading && (
                <span className="rounded-full bg-[#FFF4D2] px-1.5 py-0.5 text-[10px] font-bold text-[#102B1E]">
                  {lookupReading.reading}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 truncate text-[11px] text-[#375D4B]">
              <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
              {wordLookup.loading ? (
                <Loader2 size={11} className="animate-spin text-[#B1975C]" />
              ) : (
                <span className="truncate font-bold text-[#102B1E]">{wordLookup.meaning}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => playNativeAudio(wordLookup.word, false)}
            className="emerald-button rounded-lg p-1.5"
            aria-label="Play word audio"
          >
            <Volume2 size={12} />
          </button>
          <button
            type="button"
            onClick={() => setWordLookup(null)}
            className="rounded-lg p-1 text-[#375D4B] hover:bg-[#E8E5D8]"
            aria-label="Close"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    );
  };

  // === HYDRATION LOADING SCREEN ===
  if (isHydrating || (!currentExercise && !completionResult && !examFailed)) {
    return (
      <div className="bg-atelier-canvas fixed inset-0 z-50 flex h-[100dvh] items-center justify-center overflow-hidden p-4">
        <div className="luxury-card animate-card-in flex flex-col items-center rounded-3xl px-8 py-8 text-center">
          <Loader2 size={32} className="mb-3 animate-spin text-[#B1975C]" />
          <div className="font-luxury text-xl font-bold text-[#102B1E] sm:text-2xl">
            {t(ui, 'preparingLesson')}
          </div>
          <p className="mt-1 text-xs text-[#375D4B]">
            {lang.nativeName} · {headerTitle}
          </p>
        </div>
      </div>
    );
  }

  // === SKIP EXAM FAILED SCREEN ===
  if (examFailed && isSkipExam) {
    return (
      <div className="bg-atelier-canvas fixed inset-0 z-50 flex h-[100dvh] items-center justify-center overflow-hidden p-4">
        <div className="luxury-card animate-card-in w-full max-w-md rounded-[32px] p-7 text-center">
          <div className="mx-auto mb-3.5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-rose-200 bg-rose-50 text-rose-600">
            <XCircle size={36} />
          </div>
          <h2 className="font-luxury text-2xl font-bold text-[#102B1E] sm:text-3xl">
            {t(ui, 'examFailedTitle')}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#375D4B]">
            {t(ui, 'examFailedDesc')}
          </p>
          <div className="mt-5 space-y-2.5">
            <button
              type="button"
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
              className="emerald-button w-full rounded-2xl py-3 text-sm font-bold"
            >
              {t(ui, 'retakeExam')}
            </button>
            <button
              type="button"
              onClick={closeLessonSession}
              className="porcelain-button w-full rounded-2xl py-2.5 text-sm font-bold"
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
      <div className="bg-atelier-canvas fixed inset-0 z-50 flex h-[100dvh] items-center justify-center overflow-hidden p-4">
        <div className="luxury-card animate-card-in w-full max-w-lg rounded-[32px] p-6 text-center sm:p-8">
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#B1975C] bg-[#FAF5E8]">
            {completionResult.flameIgnitedNow ? (
              <LuxuryFlameIcon size={48} lit className="animate-flame" />
            ) : (
              <SovereignCrownIcon size={46} />
            )}
          </div>

          <h2 className="font-luxury text-3xl font-bold text-[#102B1E] sm:text-4xl">
            {isSkipExam
              ? getExamPassHeadline(
                  ui,
                  isUnitSkipExam,
                  activeSession.targetSectionNumber,
                  activeSession.targetUnitNumber
                )
              : t(ui, 'lessonComplete')}
          </h2>

          <p className="mt-1 text-xs font-medium text-[#375D4B]">
            {headerTitle} · {t(ui, 'roundLabel')} {activeSession.roundNumber}/
            {activeSession.lesson.maxRounds}
          </p>

          {completionResult.flameIgnitedNow && (
            <div className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-[#B1975C] bg-[#FAF5E8] px-3 py-2 text-xs font-bold text-[#102B1E]">
              <LuxuryFlameIcon size={18} lit className="animate-flame" />
              <span>
                {t(ui, 'flameIgnitedBanner')} ({completionResult.newStreak} {t(ui, 'streakDays')})
              </span>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#375D4B]">
                {t(ui, 'xpEarned')}
              </div>
              <div className="font-luxury mt-0.5 text-2xl font-bold text-[#B1975C]">
                +{completionResult.xpGained}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#375D4B]">
                {t(ui, 'accuracy')}
              </div>
              <div className="font-luxury mt-0.5 text-2xl font-bold text-[#102B1E]">
                {completionResult.accuracy}%
              </div>
            </div>

            <div className="rounded-2xl border border-[#D7C8A5] bg-[#FFFDF7] p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#B1975C]">
                {t(ui, 'bestCombo')}
              </div>
              <div className="font-luxury mt-0.5 flex items-center justify-center gap-1 text-2xl font-bold text-amber-600">
                <Zap size={15} />
                {completionResult.bestCombo}x
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#375D4B]">
                {t(ui, 'gemsEarned')}
              </div>
              <div className="font-luxury mt-0.5 flex items-center justify-center gap-1 text-2xl font-bold text-[#375D4B]">
                <CrystalGemIcon size={16} />+{completionResult.gemsGained}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {!isSkipExam && (
              <button
                type="button"
                onClick={() =>
                  startLessonSession({
                    ...activeSession,
                    roundNumber: nextRound,
                  })
                }
                className="emerald-button flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
              >
                <Repeat size={16} />
                <span>
                  {t(ui, 'repeatAgain')} ({t(ui, 'roundLabel')} {nextRound})
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={closeLessonSession}
              className={`${
                isSkipExam ? 'emerald-button' : 'porcelain-button'
              } w-full rounded-2xl py-2.5 text-sm font-bold`}
            >
              {t(ui, 'backToPath')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const remainingShields = Math.max(0, maxExamMistakes - examMistakes);

  return (
    <div className="bg-atelier-canvas fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none">
      {/* === ULTRA-SLIM SINGLE-ROW TOP HEADER === */}
      <header className="shrink-0 border-b border-[#E8E5D8] bg-white px-3 py-2 sm:px-5 sm:py-2.5">
        <div className="mx-auto flex max-w-3xl items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              recognizerRef.current?.stop();
              closeLessonSession();
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E8E5D8] bg-[#FAF9F5] text-[#375D4B] transition hover:border-[#102B1E] hover:text-[#102B1E] sm:h-9 sm:w-9"
            title={t(ui, 'quitLesson')}
            aria-label={t(ui, 'quitLesson')}
          >
            <X size={16} />
          </button>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between gap-2 text-[11px] leading-none">
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span className="shrink-0">
                  <CountryFlag countryCode={lang.countryCode} size="xs" />
                </span>
                <span className="truncate whitespace-nowrap font-bold text-[#102B1E]">
                  {headerTitle}
                </span>
              </div>
              <span className="shrink-0 whitespace-nowrap text-[10px] font-bold text-[#375D4B] sm:text-[11px]">
                <span className="hidden sm:inline">
                  {isSkipExam
                    ? `${t(ui, 'skipExamTag')} · `
                    : `${t(ui, 'roundLabel')} ${activeSession.roundNumber}/${activeSession.lesson.maxRounds} (${getActiveWordCountForRound(
                        activeSession.roundNumber,
                        hydratedLesson.phrases.length
                      )}) · `}
                </span>
                {index + 1}/{queue.length}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#E8E5D8]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#102B1E] via-[#375D4B] to-[#B1975C] transition-all duration-300"
                style={{ width: `${Math.max(5, progressPct)}%` }}
              />
            </div>
          </div>

          {comboCount >= 2 && (
            <div
              key={comboCount}
              className="animate-combo-bump flex shrink-0 items-center gap-0.5 rounded-full border border-[#B1975C] bg-[#FFF4D2] px-2 py-1 text-[11px] font-extrabold text-[#102B1E] sm:gap-1 sm:px-2.5"
            >
              {comboCount >= 5 ? (
                <Zap size={12} className="fill-amber-500 text-amber-600" />
              ) : (
                <Flame size={12} className="fill-amber-500 text-amber-600" />
              )}
              <span className="whitespace-nowrap">
                {comboCount}x
                <span className="hidden sm:inline"> {t(ui, 'comboTag')}</span>
              </span>
            </div>
          )}

          {isSkipExam ? (
            <div className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#B1975C] bg-[#FFF4D2] px-2 py-1 text-[10px] font-bold text-[#102B1E] sm:px-2.5 sm:text-[11px]">
              <Shield size={12} className="text-[#B1975C]" />
              <span>
                {remainingShields}/{maxExamMistakes} {t(ui, 'mistakesLeft')}
              </span>
            </div>
          ) : (
            <div className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-rose-200 bg-rose-50 px-2 py-1 sm:px-2.5">
              <RubyHeartIcon size={14} lit={state.hearts > 0} />
              <span className="text-[11px] font-bold text-rose-700">
                {state.hearts}/{state.maxHearts}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* === LOCKED ZERO-SCROLL EXERCISE STAGE === */}
      <main className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col justify-center overflow-y-auto overscroll-contain px-3 py-2 sm:px-5 sm:py-4">
        {isNewWord && (
          <div className="mb-1.5 flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#B1975C] bg-[#FFF7DF] px-2.5 py-1 text-[10px] font-bold text-[#102B1E] sm:mb-2.5 sm:text-xs">
            <Sparkles size={12} className="shrink-0 text-[#B1975C]" />
            <span className="shrink-0 rounded-full bg-[#102B1E] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#F5D996]">
              {t(ui, 'newWordBadge')}
            </span>
            <span className="truncate">{t(ui, 'newWordBanner')}</span>
          </div>
        )}

        {currentExercise?.isRetry && (
          <div className="mb-1.5 flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#B1975C] bg-[#FAF5E8] px-3 py-1 text-[11px] font-bold text-[#102B1E]">
            <RotateCcw size={12} className="text-[#B1975C]" />
            <span>{t(ui, 'retryBanner')}</span>
          </div>
        )}

        {/* === MODE 1: LISTEN & TAP WORDS (Context-Aware Grading!) === */}
        {currentExercise?.type === 'listen-tap' && (
          <div
            key={currentExercise.id}
            className="luxury-card animate-card-in rounded-3xl p-4 sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
              <div className="flex min-w-0 items-center gap-2">
                <AcousticWaveIcon size={22} />
                <span className="truncate text-[11px] font-bold uppercase tracking-wider text-[#102B1E] sm:text-xs">
                  {t(ui, 'listenTapTitle')}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {renderPhasePill()}
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="porcelain-button inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold sm:text-[11px]"
                >
                  <Eye size={12} className="text-[#375D4B]" />
                  <span>{t(ui, 'hintBtn')}</span>
                </button>
              </div>
            </div>

            {/* Clean Luxury Audio Stage (No Emoji!) */}
            <div className="mb-3.5 flex flex-col items-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3.5 sm:mb-4 sm:p-5">
              <div className="mb-2.5 flex h-8 items-center gap-1.5">
                {[0.3, 0.7, 1, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7].map((h, i) => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full bg-[#102B1E] transition-all ${
                      isSpeakingAudio ? 'sound-bar' : 'opacity-25'
                    }`}
                    style={{
                      height: `${Math.round(h * 28)}px`,
                      animationDelay: `${i * 0.08}s`,
                    }}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, false)}
                  className="emerald-button flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <CountryFlag countryCode={lang.countryCode} size="xs" />
                  <Volume2 size={14} />
                  <span>{t(ui, 'listenNormal')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, true)}
                  className="porcelain-button flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                >
                  <Snail size={14} className="text-[#B1975C]" />
                  <span>{t(ui, 'listenSlow')}</span>
                </button>
              </div>

              {showHint && (
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#D7C8A5] bg-white px-3 py-1.5 text-[11px] text-[#102B1E]">
                  <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
                  <span className="font-semibold">{localizedMeaning}</span>
                  {phraseReadingGuide && (
                    <span className="rounded-full bg-[#FFF4D2] px-2 py-0.5 font-bold">
                      {phraseReadingGuide.reading}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Answer Tray */}
            <div className="mb-3 min-h-[60px] rounded-2xl border-2 border-dashed border-[#D7C8A5] bg-[#FAF9F5] p-2.5 sm:mb-4 sm:min-h-[68px] sm:p-3">
              {selectedTiles.length === 0 ? (
                <div className="flex h-10 items-center justify-center text-center text-[11px] font-medium text-[#375D4B]/70 sm:text-xs">
                  {t(ui, 'tapWordsHint')}
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {selectedTiles.map((tile, tIdx) => {
                    const isCircled = softWarningIndices.includes(tIdx);
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => handleRemoveTile(tile)}
                        className={`relative rounded-xl px-3 py-1.5 text-sm font-bold shadow-sm transition ${
                          isCircled
                            ? 'animate-gentle-shake border-2 border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/40'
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
              <div className="mb-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-center text-[11px] font-bold text-amber-900">
                <AlertTriangle size={13} className="shrink-0 text-amber-600" />
                <span>{softWarningMessage}</span>
              </div>
            )}

            {/* Word Bank */}
            <div className="flex flex-wrap justify-center gap-2">
              {bankTiles.map((tile) => (
                <div
                  key={tile.id}
                  className="inline-flex items-center overflow-hidden rounded-xl border border-[#D7C8A5] bg-white shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectTile(tile)}
                    className="px-3 py-1.5 text-sm font-bold text-[#102B1E] transition hover:bg-[#FAF9F5]"
                  >
                    {tile.word}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInspectWord(tile.word)}
                    title={t(ui, 'tapWordInfo')}
                    className="border-l border-[#E8E5D8] bg-[#FAF9F5] px-1.5 py-2 text-[#B1975C] hover:bg-[#E8E5D8]"
                  >
                    <Info size={12} />
                  </button>
                </div>
              ))}
            </div>

            {renderWordLookupCard()}
          </div>
        )}

        {/* === MODE 2: SPEAK AFTER ME (Context-Aware Speech Check!) === */}
        {currentExercise?.type === 'speak-repeat' && (
          <div
            key={currentExercise.id}
            className="luxury-card animate-card-in rounded-3xl p-4 text-center sm:p-6"
          >
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
              <GildedMicIcon size={21} />
              <span className="truncate text-[11px] font-bold uppercase tracking-wider text-[#102B1E] sm:text-xs">
                {t(ui, 'speakRepeatTitle')}
              </span>
              {renderPhasePill()}
            </div>

            <div className="mb-3 rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3 sm:mb-4 sm:p-5">
              {currentExercise.sentenceKind === 'letter' ? (
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, false)}
                  className="mx-auto flex h-24 min-w-[96px] items-center justify-center rounded-3xl border-2 border-[#D7C8A5] bg-white px-5 text-5xl font-bold text-[#102B1E] shadow-xs transition hover:border-[#102B1E] sm:h-28 sm:min-w-[112px] sm:text-6xl"
                >
                  {currentExercise.phrase.target}
                </button>
              ) : (
                <>
                  <div className="mb-1.5 hidden text-[11px] font-semibold text-[#B1975C] sm:block">
                    {t(ui, 'tapWordInfo')}
                  </div>
                  {renderInteractiveTokens(currentExercise.phrase.tokens)}
                </>
              )}
              {renderReadingGuidePill()}
              {renderScriptBreakdownStrip(currentExercise.phrase.target, true)}

              <div className="mt-2.5 flex justify-center">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5D8] bg-white px-3 py-1 text-xs font-semibold text-[#102B1E]">
                  <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
                  <span>{localizedMeaning}</span>
                  <button
                    type="button"
                    onClick={() => playLearnerExplanationAudio(localizedMeaning)}
                    className="text-[#375D4B] hover:text-[#102B1E]"
                    title={t(ui, 'listenExplanation')}
                  >
                    <Volume2 size={12} />
                  </button>
                </div>
              </div>

              {currentExercise.sentenceKind === 'letter' &&
                (currentExercise.phrase.tipTh || currentExercise.phrase.tipEn) && (
                  <div className="mt-1.5 text-[11px] text-[#375D4B]">
                    {ui === 'th' ? 'ตัวอย่าง:' : 'Example:'}{' '}
                    <span className="font-bold text-[#102B1E]">
                      {ui === 'th' ? currentExercise.phrase.tipTh : currentExercise.phrase.tipEn}
                    </span>
                  </div>
                )}

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, false)}
                  className="emerald-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
                >
                  <CountryFlag countryCode={lang.countryCode} size="xs" />
                  <Volume2 size={14} />
                  <span>{t(ui, 'listenNormal')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, true)}
                  className="porcelain-button inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                >
                  <Snail size={14} className="text-[#B1975C]" />
                  <span>{t(ui, 'listenSlow')}</span>
                </button>
              </div>

              {renderWordLookupCard()}
            </div>

            <div className="flex flex-col items-center">
              <button
                type="button"
                disabled={feedback !== 'idle'}
                onClick={handleToggleMic}
                className={`relative flex h-17 w-17 items-center justify-center rounded-full border-2 transition-all sm:h-20 sm:w-20 ${
                  isRecording
                    ? 'scale-105 border-rose-400 bg-rose-600 text-white shadow-[0_0_24px_rgba(225,29,72,0.4)]'
                    : 'border-[#B1975C] bg-[#102B1E] text-white shadow-lg hover:scale-105 hover:bg-[#375D4B]'
                }`}
              >
                {isRecording && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-rose-400/35" />
                )}
                {isRecording ? <MicOff size={26} /> : <Mic size={26} />}
              </button>

              <div className="mt-2 text-xs font-bold text-[#102B1E]">
                {isRecording ? t(ui, 'listeningNow') : t(ui, 'tapToSpeak')}
              </div>

              {transcript && (
                <div className="mt-2.5 w-full rounded-xl border border-[#E8E5D8] bg-[#FAF9F5] px-3 py-2 text-xs">
                  <span className="text-[#375D4B]">{t(ui, 'speakHeard')}: </span>
                  <strong className="text-[#102B1E]">“{transcript}”</strong>
                  {pronScore !== null && (
                    <span
                      className={`ml-2 rounded-full px-2 py-0.5 font-bold ${
                        pronScore >= 45
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {pronScore}%
                    </span>
                  )}
                </div>
              )}

              {micError && (
                <div className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-900">
                  {micError}
                </div>
              )}

              {feedback === 'idle' && (
                <button
                  type="button"
                  onClick={handleSelfCheckSpeak}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#375D4B] underline decoration-[#B1975C] underline-offset-4 hover:text-[#102B1E]"
                >
                  <Sparkles size={12} className="text-[#B1975C]" />
                  <span>{t(ui, 'micFallbackBtn')}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* === MODE 3: LISTEN & CHOOSE MEANING (Clean, Zero Emoji!) === */}
        {currentExercise?.type === 'listen-choice' && (
          <div
            key={currentExercise.id}
            className="luxury-card animate-card-in rounded-3xl p-4 sm:p-6"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3.5">
              <div className="flex min-w-0 items-center gap-2">
                <AcousticWaveIcon size={21} />
                <span className="truncate text-[11px] font-bold uppercase tracking-wider text-[#102B1E] sm:text-xs">
                  {currentExercise.sentenceKind === 'letter'
                    ? t(ui, 'listenLetterTitle')
                    : t(ui, 'listenChoiceTitle')}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {lang.complexScript && currentExercise.sentenceKind !== 'letter' && (
                  <button
                    type="button"
                    onClick={() => setShowScriptChips((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition ${
                      showScriptChips
                        ? 'border-[#B1975C] bg-[#FAF5E8] text-[#102B1E]'
                        : 'border-[#E8E5D8] bg-white text-[#375D4B]'
                    }`}
                  >
                    <BookOpen size={10} className="text-[#B1975C]" />
                    <span>{t(ui, 'scriptReadToggle')}</span>
                  </button>
                )}
                {currentExercise.sentenceKind === 'letter' && (
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="porcelain-button inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                  >
                    <Eye size={11} className="text-[#375D4B]" />
                    <span>{t(ui, 'hintBtn')}</span>
                  </button>
                )}
                {renderPhasePill()}
              </div>
            </div>

            <div className="mb-3.5 flex flex-col items-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3.5 text-center sm:mb-4 sm:p-5">
              {currentExercise.sentenceKind === 'letter' ? (
                <>
                  <button
                    type="button"
                    onClick={() => playNativeAudio(currentExercise.phrase.target, false)}
                    className="flex h-22 min-w-[88px] items-center justify-center rounded-3xl border-2 border-[#D7C8A5] bg-white px-5 text-5xl font-bold text-[#102B1E] shadow-xs transition hover:border-[#102B1E] sm:h-26 sm:min-w-[108px] sm:text-6xl"
                    title={t(ui, 'listenNormal')}
                  >
                    {currentExercise.phrase.target}
                  </button>
                  {(showHint || feedback !== 'idle') && renderReadingGuidePill()}
                  {showHint && (currentExercise.phrase.tipTh || currentExercise.phrase.tipEn) && (
                    <div className="mt-1 text-[11px] text-[#375D4B]">
                      {ui === 'th' ? currentExercise.phrase.tipTh : currentExercise.phrase.tipEn}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="mb-1.5 hidden text-[11px] font-semibold text-[#B1975C] sm:block">
                    {t(ui, 'tapWordInfo')}
                  </div>
                  {renderInteractiveTokens(currentExercise.phrase.tokens)}
                  {renderReadingGuidePill()}
                  {renderScriptBreakdownStrip(currentExercise.phrase.target, feedback !== 'idle')}
                </>
              )}

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, false)}
                  className="emerald-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
                >
                  <CountryFlag countryCode={lang.countryCode} size="xs" />
                  <Volume2 size={14} />
                  <span>{t(ui, 'listenNormal')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playNativeAudio(currentExercise.phrase.target, true)}
                  className="porcelain-button inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                >
                  <Snail size={14} className="text-[#B1975C]" />
                  <span>{t(ui, 'listenSlow')}</span>
                </button>
              </div>

              <div className="w-full">{renderWordLookupCard()}</div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
              {currentExercise.choices?.map((choice) => {
                const selected = chosenOptionId === choice.id;
                const displayChoice =
                  ui !== 'th' && ui !== 'en'
                    ? translatedChoices[choice.id] ?? (isTranslatingChoices ? '...' : choice.text)
                    : choice.text;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={feedback !== 'idle'}
                    onClick={() => {
                      playTileClick(state.soundEnabled);
                      setChosenOptionId(choice.id);
                    }}
                    className={`rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition sm:p-3.5 ${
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
          <div
            key={currentExercise.id}
            className="luxury-card animate-card-in rounded-3xl p-4 sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Sparkles size={18} className="shrink-0 text-[#B1975C]" />
                <span className="truncate text-[11px] font-bold uppercase tracking-wider text-[#102B1E] sm:text-xs">
                  {t(ui, 'matchPairsTitle')}
                </span>
              </div>
              {renderPhasePill()}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <div className="space-y-2">
                {leftPairs.map((item) => {
                  const matched = matchedIds.includes(item.id);
                  const active = selectedLeft === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handleSelectLeftPair(item.id, item.text)}
                      className={`w-full rounded-2xl border p-2.5 text-left transition sm:p-3 ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700/60'
                          : active
                            ? 'border-[#102B1E] bg-[#102B1E] text-white'
                            : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                      }`}
                    >
                      <div className="text-xs font-bold sm:text-sm">{item.text}</div>
                      {item.rom && (
                        <div
                          className={`mt-0.5 truncate text-[10px] ${
                            active ? 'text-[#D7C8A5]' : 'text-[#375D4B]'
                          }`}
                        >
                          {item.rom}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                {rightPairs.map((item) => {
                  const matched = matchedIds.includes(item.id);
                  const err = pairFlashError === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handleSelectRightPair(item.id)}
                      className={`flex min-h-[52px] w-full items-center rounded-2xl border p-2.5 text-left text-xs font-semibold transition sm:min-h-[58px] sm:p-3 sm:text-sm ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700/60'
                          : err
                            ? 'animate-gentle-shake border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                      }`}
                    >
                      {isTranslatingChoices && ui !== 'th' && ui !== 'en' ? '...' : item.text}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* === MODE 5: STRICT DOTTED-LINE + FREEHAND CHARACTER TRACING === */}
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
              recordCorrect('exact');
            }}
          />
        )}

        {/* === MODE 6: REAL-LIFE Q&A DIALOGUE — WORD-TILE BUILDER (Context-Aware Grading!) === */}
        {currentExercise?.type === 'dialogue-qa' && activeDialogue && (
          <div
            key={currentExercise.id}
            className="luxury-card animate-card-in rounded-3xl p-3.5 sm:p-6"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <MessageCircle size={16} className="shrink-0 text-[#B1975C]" />
                <span className="truncate text-[11px] font-bold uppercase tracking-wider text-[#102B1E] sm:text-xs">
                  {t(ui, 'dialogueQaTitle')}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {renderPhasePill()}
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="porcelain-button inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                >
                  <Eye size={11} className="text-[#375D4B]" />
                  <span>{t(ui, 'hintBtn')}</span>
                </button>
              </div>
            </div>

            {/* Speaker Question Bubble (Clean luxury vector badge, zero emoji!) */}
            <div className="mb-3 rounded-2xl rounded-tl-md border border-[#D7C8A5] bg-[#FAF9F5] p-3 sm:p-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#102B1E] text-[#D7C8A5]">
                    <MessageCircle size={13} />
                  </span>
                  <div className="leading-tight">
                    <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#B1975C]">
                      {t(ui, 'dialogueQuestionTag')}
                    </div>
                    <div className="text-[11px] font-bold text-[#102B1E]">
                      {dialogueUiMeta?.situation || activeDialogue.situationEn}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => playNativeAudio(activeDialogue.questionTarget, false)}
                    className="emerald-button flex h-8 w-8 items-center justify-center rounded-xl"
                    title={t(ui, 'listenNormal')}
                  >
                    <Volume2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => playNativeAudio(activeDialogue.questionTarget, true)}
                    className="porcelain-button flex h-8 w-8 items-center justify-center rounded-xl"
                    title={t(ui, 'listenSlow')}
                  >
                    <Snail size={13} className="text-[#B1975C]" />
                  </button>
                </div>
              </div>

              <div className="text-center">
                {renderInteractiveTokens(activeDialogue.questionTokens, true)}
                {renderReadingGuidePill(activeDialogue.questionTarget, activeDialogue.questionRom)}
              </div>

              <div className="mt-1.5 text-center text-[11px] font-medium text-[#375D4B]">
                “{dialogueUiMeta?.questionMeaning || activeDialogue.questionEn}”
              </div>

              {showHint && (
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#D7C8A5] bg-white px-2.5 py-1 text-[11px] text-[#102B1E]">
                  <span className="font-semibold text-[#B1975C]">{t(ui, 'hintBtn')}:</span>
                  <span className="font-bold">
                    {dialogueUiMeta?.replyMeaning || activeDialogue.replyMeaningEn}
                  </span>
                  {activeDialogue.coreKeywords[0] && (
                    <span className="rounded-full bg-[#EEF5F1] px-2 py-0.5 text-[10px] font-bold text-[#102B1E]">
                      {activeDialogue.coreKeywords[0]}
                    </span>
                  )}
                </div>
              )}

              {renderWordLookupCard()}
            </div>

            {/* Word-Tile Reply Answer Tray */}
            <div className="mb-1 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#375D4B]">
              <span>{t(ui, 'dialogueAnswerTag')}</span>
              {dialogueSelectedTiles.length > 0 && feedback === 'idle' && (
                <button
                  type="button"
                  onClick={() => {
                    setDialogueBankTiles((prev) => [...prev, ...dialogueSelectedTiles]);
                    setDialogueSelectedTiles([]);
                    setSoftWarningIndices([]);
                    setSoftWarningMessage(null);
                  }}
                  className="text-[10px] font-bold normal-case text-[#B1975C] hover:text-[#102B1E]"
                >
                  {ui === 'th' ? 'ล้างคำตอบ' : ui === 'zh-CN' ? '清空' : 'Clear'}
                </button>
              )}
            </div>

            <div className="mb-2.5 min-h-[54px] rounded-2xl rounded-tr-md border-2 border-dashed border-[#D7C8A5] bg-[#FFFEFA] p-2.5 sm:mb-3 sm:min-h-[62px]">
              {dialogueSelectedTiles.length === 0 ? (
                <div className="flex h-8 items-center justify-center text-center text-[11px] font-medium text-[#375D4B]/75">
                  {t(ui, 'dialogueTapWordsHint')}
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {dialogueSelectedTiles.map((tile, tIdx) => {
                    const isCircled = softWarningIndices.includes(tIdx);
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => handleRemoveDialogueTile(tile)}
                        className={`relative rounded-xl px-3 py-1.5 text-sm font-bold shadow-sm transition ${
                          isCircled
                            ? 'animate-gentle-shake border-2 border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/40'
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
              <div className="mb-2 flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-center text-[11px] font-bold text-amber-900">
                <AlertTriangle size={13} className="shrink-0 text-amber-600" />
                <span>{softWarningMessage}</span>
              </div>
            )}

            {/* Selectable Individual Word Tiles Bank (with (i) live dictionary lookup!) */}
            {isHydratingDialogue ? (
              <div className="flex items-center justify-center gap-2 py-4 text-xs text-[#375D4B]">
                <Loader2 size={15} className="animate-spin text-[#B1975C]" />
                <span>{t(ui, 'preparingLesson')}</span>
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                {dialogueBankTiles.map((tile) => (
                  <div
                    key={tile.id}
                    className="inline-flex items-center overflow-hidden rounded-xl border border-[#D7C8A5] bg-white shadow-xs"
                  >
                    <button
                      type="button"
                      disabled={feedback !== 'idle'}
                      onClick={() => handleSelectDialogueTile(tile)}
                      className="px-2.5 py-1.5 text-xs font-bold text-[#102B1E] transition hover:bg-[#FAF9F5] sm:px-3 sm:text-sm"
                    >
                      {tile.word}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInspectWord(tile.word)}
                      title={t(ui, 'tapWordInfo')}
                      className="border-l border-[#E8E5D8] bg-[#FAF9F5] px-1.5 py-2 text-[#B1975C] hover:bg-[#E8E5D8]"
                    >
                      <Info size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* === COMPACT BOTTOM ACTION & FEEDBACK DOCK === */}
      <footer
        className={`shrink-0 border-t px-3 py-2.5 transition-colors sm:px-6 sm:py-3 ${
          feedback === 'correct'
            ? 'border-emerald-200 bg-[#EEF5F1]'
            : feedback === 'wrong'
              ? 'border-rose-200 bg-rose-50'
              : 'border-[#E8E5D8] bg-white'
        }`}
      >
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2.5">
          {feedback === 'idle' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  queueRetry(currentExercise);
                  setIndex((i) => i + 1);
                }}
                className="px-2 py-1.5 text-xs font-bold text-[#375D4B] transition hover:text-[#102B1E]"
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
                    className="emerald-button min-w-[140px] flex-1 rounded-2xl px-6 py-2.5 text-sm font-bold disabled:opacity-40 sm:flex-none sm:px-8"
                  >
                    {t(ui, 'checkAnswer')}
                  </button>
                )}
            </>
          ) : (
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-2.5">
                {feedback === 'correct' ? (
                  <CheckCircle2 size={21} className="mt-0.5 shrink-0 text-[#375D4B]" />
                ) : (
                  <XCircle size={21} className="mt-0.5 shrink-0 text-rose-600" />
                )}
                <div className="min-w-0">
                  <div
                    className={`flex flex-wrap items-center gap-1.5 text-xs font-bold sm:text-sm ${
                      feedback === 'correct' ? 'text-[#102B1E]' : 'text-rose-800'
                    }`}
                  >
                    <span>
                      {feedback === 'correct'
                        ? feedbackQuality === 'context'
                          ? t(ui, 'contextCorrectTitle')
                          : t(ui, 'correctTitle')
                        : t(ui, 'wrongTitle')}
                    </span>
                    {feedback === 'correct' && feedbackQuality === 'context' && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#375D4B]/30 bg-white px-2 py-0.5 text-[10px] font-bold text-[#375D4B]">
                        <Sparkles size={10} className="text-[#B1975C]" />
                        <span>{ui === 'th' ? 'สื่อความหมายถูกต้อง' : ui === 'zh-CN' ? '意思正确' : 'Meaning Match'}</span>
                      </span>
                    )}
                    {feedback === 'correct' && comboCount >= 2 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#B1975C] bg-[#FFF4D2] px-2 py-0.5 text-[10px] font-extrabold text-[#102B1E]">
                        <Flame size={11} className="fill-amber-500 text-amber-600" />
                        <span>
                          {comboCount} {t(ui, 'inARow')}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Accurate Exercise-Specific Feedback Line */}
                  <div className="mt-0.5 truncate text-[11px] text-[#375D4B] sm:text-xs">
                    {currentExercise.type === 'trace-script' && currentExercise.traceChar ? (
                      <>
                        <span className="font-bold text-[#102B1E]">
                          {currentExercise.traceChar.char} ({currentExercise.traceChar.romanization})
                        </span>
                        <span className="ml-1.5">
                          — {currentExercise.traceChar.exampleWord} (
                          {ui === 'th'
                            ? currentExercise.traceChar.exampleMeaningTh
                            : currentExercise.traceChar.exampleMeaningEn}
                          )
                        </span>
                      </>
                    ) : currentExercise.type === 'dialogue-qa' && activeDialogue ? (
                      <>
                        <span className="mr-1 font-medium">
                          {feedback === 'wrong'
                            ? t(ui, 'correctAnswerLabel')
                            : feedbackQuality === 'context'
                              ? t(ui, 'suggestedFullLabel')
                              : ''}
                        </span>
                        <span className="font-bold text-[#102B1E]">
                          {activeDialogue.replyTarget}
                        </span>
                        <span className="ml-1.5">
                          —{' '}
                          {dialogueUiMeta?.replyMeaning ||
                            (ui === 'th'
                              ? activeDialogue.replyMeaningTh
                              : activeDialogue.replyMeaningEn)}
                        </span>
                      </>
                    ) : (
                      <>
                        {feedback === 'wrong' ? (
                          <span className="mr-1 font-medium">{t(ui, 'correctAnswerLabel')}</span>
                        ) : feedbackQuality === 'context' ? (
                          <span className="mr-1 font-medium">{t(ui, 'suggestedFullLabel')}</span>
                        ) : null}
                        <span className="font-bold text-[#102B1E]">
                          {currentExercise.phrase.target}
                        </span>
                        {phraseReadingGuide && (
                          <span className="ml-1 font-semibold text-[#B1975C]">
                            ({phraseReadingGuide.reading})
                          </span>
                        )}
                        <span className="ml-1.5">— {localizedMeaning}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleContinue}
                className={`shrink-0 rounded-2xl px-6 py-2.5 text-sm font-bold text-white transition sm:px-8 ${
                  feedback === 'correct'
                    ? 'bg-[#102B1E] hover:bg-[#375D4B]'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {t(ui, 'continueBtn')}
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};
