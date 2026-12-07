import type { PhraseItem, SentenceKind } from '../types';

/**
 * Classifies a phrase into Vocabulary (word), Statement (บอกเล่า), or Question (คำถาม)
 */
export function detectSentenceKind(
  phrase: Pick<PhraseItem, 'meaningEn' | 'target' | 'tokens'>
): SentenceKind {
  const en = phrase.meaningEn.trim();
  const enLow = en.toLowerCase();
  const tgt = phrase.target.trim();

  if (
    en.includes('?') ||
    /[?？؟]/.test(tgt) ||
    /^(how|where|what|which|who|when|why|can i|could|do you|does|is this|are you|may i)\b/.test(
      enLow
    )
  ) {
    return 'question';
  }

  const enWords = en.split(/\s+/).filter(Boolean).length;
  if (phrase.tokens.length >= 3 || enWords >= 3) {
    return 'statement';
  }

  return 'word';
}
