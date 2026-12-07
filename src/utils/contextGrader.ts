import type { DialogueQAItem } from '../types';

export type ContextGradeStatus = 'exact' | 'context' | 'soft-warn' | 'wrong';

export interface GradeResult {
  status: ContextGradeStatus;
  wrongIndices: number[];
  reason?: 'exact' | 'reordered' | 'core-meaning' | 'alternate-valid' | 'need-keyword' | 'off-topic' | 'negation-mismatch';
}

/**
 * Normalizes any token across Latin (accent-insensitive), CJK, Thai, Korean, Cyrillic, and Arabic
 * by stripping punctuation and whitespace.
 */
export function normalizeToken(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[.,!?;:'"’‘`()[\]{}\-—_؟،。！？、¿¡«»\s]+/g, '')
    .trim();
}

/**
 * Benign polite / grammatical filler tokens that may be omitted, added, or slightly reordered
 * without breaking the core real-world meaning of an answer.
 */
const FILLER_TOKENS = new Set<string>([
  // English
  'a', 'an', 'the', 'i', 'am', 'im', 'is', 'are', 'it', 'its', 'my', 'your', 'our',
  'to', 'for', 'of', 'at', 'in', 'on', 'by', 'with', 'please', 'will', 'would', 'very',
  'so', 'really', 'just', 'do', 'does', 'us', 'me', 'you', 'we', 'one', 'here', 'there',
  'this', 'that', 'rather', 'first', 'today', 'let', 'get', 'have', 'and', 'then', 'atthe',
  'iam', 'iwill', 'thanks', 'thank', 'thankyou', 'also', 'too', 'ofcourse',
  // Thai
  'ครับ', 'ค่ะ', 'คะ', 'นะครับ', 'นะคะ', 'นะ', 'เลย', 'มาก', 'ฉัน', 'ผม', 'คุณ', 'อัน',
  'ที่', 'ด้วย', 'หน่อย', 'ขอ', 'ก็', 'แล้ว', 'หนึ่ง', 'แก้ว', 'จาน', 'ใบ', 'ชิ้น', 'นี้', 'นั้น',
  'ขอบคุณ', 'ยินดี', 'แบบ', 'อยาก', 'เอา',
  // Japanese
  'は', 'を', 'が', 'に', 'で', 'の', 'も', 'と', 'ね', 'よ', 'です', 'ます', 'とても',
  'ください', 'お願いします', 'おねがいします', '一つ', 'ひとつ', 'これ', 'この', 'ありがとう',
  // Korean
  '정말', '너무', '아주', '좀', '주세요', '이', '가', '은', '는', '을', '를', '에',
  '으로', '로', '해요', '이에요', '예요', '한', '잔', '감사합니다', '오늘',
  // Chinese
  '的', '了', '呢', '吧', '啊', '很', '非常', '我', '你', '您', '请', '给', '一', '一杯',
  '一道', '这', '道', '座', '个', '这个', '谢谢', '已经',
  // French
  'un', 'une', 'le', 'la', 'les', 'l', 'de', 'du', 'des', 'je', 'j', 'suis', 'est',
  'tres', 'sil', 'vous', 'plait', 'silvousplait', 'mon', 'cest', 'ce', 'a', 'au', 'en',
  'beaucoup', 'par', 'merci', 'ai', 'jai',
  // Spanish
  'un', 'una', 'el', 'la', 'los', 'las', 'de', 'a', 'yo', 'es', 'esta', 'muy', 'por',
  'favor', 'porfavor', 'voy', 'me', 'te', 'con', 'gracias', 'tengo', 'esto', 'este',
  // Italian
  'un', 'una', 'il', 'lo', 'la', 'i', 'gli', 'le', 'di', 'a', 'per', 'favore', 'perfavore',
  'molto', 'sto', 'ho', 'e', 'con', 'questo', 'grazie', 'certo',
  // German
  'ein', 'eine', 'einen', 'der', 'die', 'das', 'den', 'dem', 'ich', 'es', 'ist', 'sehr',
  'bitte', 'mit', 'sie', 'ihnen', 'schon', 'danke', 'gerne',
]);

/**
 * Negation words — flipping or dropping a negation reverses meaning (e.g. "spicy" vs "not spicy").
 */
const NEGATION_TOKENS = new Set<string>([
  'no', 'not', 'never', 'dont', 'cannot', 'cant', 'wont',
  'ไม่', 'ไม่ใช่', 'อย่า',
  'いいえ', 'ない', 'ません',
  '아니요', '안', '못',
  '不', '不是', '没', '没有', '不要',
  'non', 'ne', 'pas', 'jamais',
  'nein', 'nicht', 'kein', 'keine',
  'nessun',
]);

export function isFillerToken(norm: string): boolean {
  return FILLER_TOKENS.has(norm);
}

function hasNegation(norms: string[]): boolean {
  return norms.some((n) => NEGATION_TOKENS.has(n));
}

function tokenMatchesSet(norm: string, targets: string[]): boolean {
  if (!norm) return false;
  return targets.some((t) => {
    if (!t) return false;
    if (norm === t) return true;
    // Allow close substring match for CJK/Thai/agglutinative chunks of length >= 2 (e.g. "咖啡" inside "热咖啡")
    if (norm.length >= 2 && t.length >= 2 && (norm.includes(t) || t.includes(norm))) {
      return true;
    }
    return false;
  });
}

/**
 * Smart context-aware grader for Listen & Tap Word assembly (`listen-tap`).
 * - Exact sequence => 'exact'
 * - Same core meaning (minor word swap or omitted optional polite/filler particle, ZERO off-context distractors,
 *   and negation preserved) => 'context' (marks CORRECT!)
 * - Minor slip (1-2 stray words) => 'soft-warn' (circle misplaced word without losing a heart)
 * - Otherwise => 'wrong'
 */
export function gradeListenTap(
  userWords: string[],
  expectedTokens: string[]
): GradeResult {
  const userNorm = userWords.map(normalizeToken).filter(Boolean);
  const expNorm = expectedTokens.map(normalizeToken).filter(Boolean);

  if (userNorm.length === 0 || expNorm.length === 0) {
    return { status: 'wrong', wrongIndices: [] };
  }

  // 1. Exact order match (or identical joined string for spacing variations)
  if (
    userNorm.join(' ') === expNorm.join(' ') ||
    userNorm.join('') === expNorm.join('')
  ) {
    return { status: 'exact', wrongIndices: [], reason: 'exact' };
  }

  // Single-token target requires that exact single word
  if (expNorm.length === 1) {
    return {
      status: 'wrong',
      wrongIndices: userWords.map((_, i) => i),
      reason: 'off-topic',
    };
  }

  const expSet = new Set(expNorm);
  const wrongIndices: number[] = [];
  const foreignIndices: number[] = [];

  userNorm.forEach((w, idx) => {
    if (w !== expNorm[idx]) wrongIndices.push(idx);
    if (!expSet.has(w)) foreignIndices.push(idx);
  });

  // Check negation integrity (don't treat "spicy" as equal to "not spicy"!)
  const expHasNeg = hasNegation(expNorm);
  const userHasNeg = hasNegation(userNorm);
  if (expHasNeg !== userHasNeg) {
    return {
      status: 'soft-warn',
      wrongIndices: wrongIndices.length > 0 ? wrongIndices : [0],
      reason: 'negation-mismatch',
    };
  }

  // Core content tokens = expected tokens minus optional fillers
  const expCore = expNorm.filter((t) => !FILLER_TOKENS.has(t));
  const effectiveCore = expCore.length > 0 ? expCore : expNorm;
  const userSet = new Set(userNorm);
  const matchedCore = effectiveCore.filter((c) => userSet.has(c)).length;

  // 2. Contextually Correct! Zero foreign/distractor words AND communicates the core meaning
  if (foreignIndices.length === 0) {
    // Same exact set of words, slightly different order (e.g. "ขอบคุณ มาก" / "ดี มาก")
    if (matchedCore === effectiveCore.length && userNorm.length >= effectiveCore.length) {
      return {
        status: 'context',
        wrongIndices: [],
        reason: userNorm.length === expNorm.length ? 'reordered' : 'core-meaning',
      };
    }

    // Omitted only optional filler/polite words (kept all core keywords)
    if (matchedCore === effectiveCore.length) {
      return { status: 'context', wrongIndices: [], reason: 'core-meaning' };
    }

    // For longer 3+ core-word sentences, accept if >= 65% of core keywords are present with zero distractors
    if (effectiveCore.length >= 3 && matchedCore / effectiveCore.length >= 0.65) {
      return { status: 'context', wrongIndices: [], reason: 'core-meaning' };
    }
  }

  // 3. Soft warning if user overlapped significantly or slipped by 1–2 words
  const overlapCount = userNorm.filter((w) => expSet.has(w)).length;
  if (
    foreignIndices.length <= 1 &&
    (wrongIndices.length <= 2 || overlapCount >= Math.max(1, expNorm.length - 1))
  ) {
    const highlight =
      foreignIndices.length > 0
        ? foreignIndices
        : wrongIndices.length > 0
          ? wrongIndices
          : [userWords.length - 1];
    return { status: 'soft-warn', wrongIndices: highlight, reason: 'off-topic' };
  }

  return { status: 'wrong', wrongIndices: foreignIndices.length > 0 ? foreignIndices : wrongIndices };
}

/**
 * Smart context-aware grader for Word-Tile Real Conversation Q&A (`dialogue-qa`).
 * Lets learners construct natural replies from individual word tiles:
 * - Exact model reply => 'exact'
 * - Contains valid context keyword(s) (concise reply, reordered words, or valid alternate word
 *   like answering "tea" or "water" when asked "What would you like to drink?") with ZERO
 *   off-context distractor words => 'context' (marks CORRECT!)
 * - Only picked polite filler words (e.g. "please") => 'soft-warn' (prompt to add a key word)
 * - Mixed in 1 off-context distractor alongside a valid keyword => 'soft-warn' (circle only that word!)
 * - Completely off-topic distractors => 'wrong'
 */
export function gradeDialogueReply(
  userWords: string[],
  dialogue: DialogueQAItem
): GradeResult {
  const userNorm = userWords.map(normalizeToken).filter(Boolean);
  const modelNorm = dialogue.replyTokens.map(normalizeToken).filter(Boolean);

  if (userNorm.length === 0) {
    return { status: 'wrong', wrongIndices: [] };
  }

  // 1. Exact full model sentence match
  if (
    modelNorm.length > 0 &&
    (userNorm.join(' ') === modelNorm.join(' ') ||
      userNorm.join('') === modelNorm.join(''))
  ) {
    return { status: 'exact', wrongIndices: [], reason: 'exact' };
  }

  // Build valid keyword pool (explicit coreKeywords + non-filler model tokens + bonusTokens)
  const bonusNorm = (dialogue.bonusTokens ?? []).map(normalizeToken).filter(Boolean);
  const explicitCore = (dialogue.coreKeywords ?? []).map(normalizeToken).filter(Boolean);
  const derivedModelCore = modelNorm.filter((t) => !FILLER_TOKENS.has(t));
  const acceptedCore = Array.from(
    new Set([...explicitCore, ...bonusNorm, ...(explicitCore.length === 0 ? derivedModelCore : [])])
  );

  // Allowed benign tokens = all replyTokens + bonusTokens + coreKeywords + multilingual fillers
  const allowedValidSet = Array.from(new Set([...modelNorm, ...bonusNorm, ...explicitCore]));
  const distractorNorm = (dialogue.distractorTokens ?? []).map(normalizeToken).filter(Boolean);

  const offTopicIndices: number[] = [];
  let coreHits = 0;
  let usedBonus = false;

  userNorm.forEach((w, idx) => {
    const isExplicitDistractor =
      distractorNorm.includes(w) && !allowedValidSet.includes(w);
    const isAllowed =
      tokenMatchesSet(w, allowedValidSet) || FILLER_TOKENS.has(w);

    if (isExplicitDistractor || !isAllowed) {
      offTopicIndices.push(idx);
      return;
    }

    if (tokenMatchesSet(w, acceptedCore)) {
      coreHits++;
    }
    if (bonusNorm.includes(w)) {
      usedBonus = true;
    }
  });

  // 2. Zero off-topic distractors AND at least 1 genuine semantic context keyword!
  if (offTopicIndices.length === 0 && coreHits >= 1) {
    return {
      status: 'context',
      wrongIndices: [],
      reason: usedBonus ? 'alternate-valid' : 'core-meaning',
    };
  }

  // 3. User picked ONLY polite filler words (e.g., "please" / "I am") — gently ask to add a main word
  if (offTopicIndices.length === 0 && coreHits === 0) {
    return {
      status: 'soft-warn',
      wrongIndices: [],
      reason: 'need-keyword',
    };
  }

  // 4. User got a right keyword right, but accidentally added 1 off-topic distractor word
  if (coreHits >= 1 && offTopicIndices.length === 1) {
    return {
      status: 'soft-warn',
      wrongIndices: offTopicIndices,
      reason: 'off-topic',
    };
  }

  // 5. Off-topic answer
  return {
    status: 'wrong',
    wrongIndices: offTopicIndices,
    reason: 'off-topic',
  };
}

/**
 * Context-aware grading for Speak-After-Me pronunciation checks.
 * Accepts clear natural speech even when minor filler words or accents aren't 100% literal.
 */
export function gradeSpokenAnswer(
  spoken: string,
  expected: string,
  romanization: string | undefined,
  score: number
): 'exact' | 'context' | 'wrong' {
  if (score >= 72) return 'exact';
  if (score >= 45) return 'context';

  const spokenNorm = normalizeToken(spoken);
  if (!spokenNorm) return 'wrong';

  const expWords = expected
    .split(/\s+/)
    .map(normalizeToken)
    .filter((w) => w && !FILLER_TOKENS.has(w));
  const romWords = (romanization || '')
    .split(/[\s-]+/)
    .map(normalizeToken)
    .filter((w) => w.length >= 2 && !FILLER_TOKENS.has(w));

  const targetList = expWords.length > 0 ? expWords : romWords;
  if (targetList.length === 0) return 'wrong';

  const hits = targetList.filter((kw) => spokenNorm.includes(kw)).length;
  if (hits / targetList.length >= 0.6) {
    return 'context';
  }
  return 'wrong';
}
