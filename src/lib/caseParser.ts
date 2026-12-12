import type { CaseDictionary, QuizQuestion } from '@/types/case';

export function extractJsonString(raw: string) {
  let trimmed = String(raw || '').replace(/^\uFEFF/, '').trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch) {
    trimmed = fenceMatch[1].trim();
  } else {
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      trimmed = trimmed.slice(firstBrace, lastBrace + 1);
    }
  }
  return trimmed;
}

export function stripCommentsAndTrailingCommas(src: string) {
  let noComments = '';
  let inStr = false;
  let escChar = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1];
    if (inStr) {
      noComments += ch;
      if (escChar) {
        escChar = false;
      } else if (ch === '\\') {
        escChar = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }
    if (ch === '"') {
      inStr = true;
      noComments += ch;
    } else if (ch === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      noComments += '\n';
    } else if (ch === '/' && next === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i++;
    } else {
      noComments += ch;
    }
  }

  let out = '';
  inStr = false;
  escChar = false;
  for (let i = 0; i < noComments.length; i++) {
    const ch = noComments[i];
    if (inStr) {
      out += ch;
      if (escChar) {
        escChar = false;
      } else if (ch === '\\') {
        escChar = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }
    if (ch === '"') {
      inStr = true;
      out += ch;
    } else if (ch === ',') {
      let j = i + 1;
      while (j < noComments.length && /\s/.test(noComments[j])) j++;
      if (noComments[j] === '}' || noComments[j] === ']') continue;
      out += ch;
    } else {
      out += ch;
    }
  }
  return out;
}

export function sanitizeAndParseAiJson(raw: string): { parsed: CaseDictionary; repaired: boolean; notes: string[] } {
  const cleanRaw = String(raw || '').replace(/^\uFEFF/, '').trim();
  try {
    return { parsed: JSON.parse(cleanRaw) as CaseDictionary, repaired: false, notes: [] };
  } catch {
    // continue
  }

  const notes: string[] = [];
  const candidate = extractJsonString(cleanRaw);
  if (candidate !== cleanRaw) notes.push('stripped surrounding commentary/markdown fences');
  try {
    return { parsed: JSON.parse(candidate) as CaseDictionary, repaired: true, notes };
  } catch {
    // continue
  }

  const cleaned = stripCommentsAndTrailingCommas(candidate);
  if (cleaned !== candidate) notes.push('removed comments or trailing commas');
  try {
    return { parsed: JSON.parse(cleaned) as CaseDictionary, repaired: true, notes };
  } catch (err) {
    if (!cleaned.includes('"') && (cleaned.includes('“') || cleaned.includes('”'))) {
      const quoteFixed = cleaned.replace(/[“”]/g, '"');
      try {
        notes.push('normalized curly structural quotes');
        return { parsed: JSON.parse(quoteFixed) as CaseDictionary, repaired: true, notes };
      } catch {
        // fall through
      }
    }
    throw err;
  }
}

export function isTrueFalseQuestion(q: Partial<QuizQuestion> | null | undefined): boolean {
  if (!q) return false;
  if (q.type === 'true_false') return true;
  if (Array.isArray(q.options) && q.options.length === 2) {
    const joined = q.options.map((o) => String(o || '').trim().toLowerCase()).sort().join('|');
    if (joined === 'false|true') return true;
  }
  return false;
}

export function validateQuizArray(
  arr: unknown,
  minCount: number,
  contextName: string,
  errors: string[]
) {
  if (!Array.isArray(arr) || arr.length < minCount) {
    errors.push(`"${contextName}" must contain an array of at least ${minCount} quiz question${minCount > 1 ? 's' : ''}.`);
    return;
  }
  arr.forEach((item, idx) => {
    const q = item as Partial<QuizQuestion>;
    if (!q || typeof q.question !== 'string' || !q.question.trim()) {
      errors.push(`${contextName} question #${idx + 1} is missing "question" text.`);
    }
    const isTF = isTrueFalseQuestion(q);
    if (isTF) {
      if (!Array.isArray(q.options) || q.options.length !== 2) {
        errors.push(`${contextName} True/False question #${idx + 1} must have 2 "options" (["True", "False"]).`);
      }
      if (typeof q.correct_index !== 'number' || q.correct_index < 0 || q.correct_index > 1) {
        errors.push(`${contextName} True/False question #${idx + 1} must have "correct_index" of 0 (True) or 1 (False).`);
      }
    } else {
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        errors.push(`${contextName} question #${idx + 1} must have 4 "options" (or 2 options for True/False).`);
      }
      if (typeof q.correct_index !== 'number' || q.correct_index < 0 || q.correct_index > 3) {
        errors.push(`${contextName} question #${idx + 1} must have "correct_index" between 0 and 3.`);
      }
    }
  });
}

export function validateDictionary(data: Partial<CaseDictionary> | null | undefined) {
  const errors: string[] = [];
  if (!data || typeof data !== 'object') return ['Root value must be a JSON object.'];

  if (!data.case_briefing || !data.case_briefing.title) {
    errors.push('Missing "case_briefing.title".');
  }
  if (!data.clipboard || !Array.isArray(data.clipboard.rows) || data.clipboard.rows.length === 0) {
    errors.push('Missing "clipboard.rows" (must be a non-empty array).');
  }
  if (!Array.isArray(data.records) || data.records.length < 1 || data.records.length > 15) {
    errors.push('"records" must be an array of 1–15 case records (10 recommended).');
  } else {
    data.records.forEach((rec, i) => {
      const label = `records[${i}] (${rec?.title || 'untitled'})`;
      if (!rec.title) errors.push(`${label} is missing "title".`);
      validateQuizArray(rec.quiz, 2, `${label}.quiz`, errors);
    });
  }

  if (!data.atlas || !data.atlas.title) {
    errors.push('Missing "atlas.title".');
  } else {
    validateQuizArray(data.atlas.quiz, 2, 'atlas.quiz', errors);
  }

  if (!data.final_quiz || !Array.isArray(data.final_quiz.questions) || data.final_quiz.questions.length < 1) {
    errors.push('Missing "final_quiz.questions" array.');
  } else {
    validateQuizArray(data.final_quiz.questions, 1, 'final_quiz.questions', errors);
  }

  if (data.image_requests && !Array.isArray(data.image_requests)) {
    errors.push('"image_requests" must be an array when provided.');
  }

  if (data.evidence_drawer?.quiz && data.evidence_drawer.quiz.length > 0) {
    validateQuizArray(data.evidence_drawer.quiz, 1, 'evidence_drawer.quiz', errors);
  }

  if (data.presentation) {
    if (!Array.isArray(data.presentation.slides) || data.presentation.slides.length < 1) {
      errors.push('"presentation.slides" must contain at least 1 slide (5 recommended).');
    }
    validateQuizArray(
      data.presentation.quiz ? [data.presentation.quiz] : [],
      1,
      'presentation.quiz',
      errors
    );
  }

  if (data.forum) {
    if (!data.forum.op_post || !data.forum.op_post.body) {
      errors.push('"forum.op_post.body" is required when "forum" is provided.');
    }
    if (!Array.isArray(data.forum.comments) || data.forum.comments.length < 1) {
      errors.push('"forum.comments" must contain at least 1 comment.');
    }
    validateQuizArray(
      data.forum.quiz ? [data.forum.quiz] : [],
      1,
      'forum.quiz',
      errors
    );
  }

  return errors;
}

export function shuffleAllCaseQuizzes(data: CaseDictionary) {
  let runningPrev = -1;
  const shuffleList = (questions?: QuizQuestion[]) => {
    if (!Array.isArray(questions)) return;
    questions.forEach((q) => {
      if (!q || !Array.isArray(q.options) || q.options.length < 2) return;
      // Keep True/False always ordered as ["True", "False"] (never scramble to False/True)
      if (isTrueFalseQuestion(q)) {
        q.type = 'true_false';
        const correctText = String(q.options[q.correct_index] || '').trim().toLowerCase();
        q.options = ['True', 'False'];
        q.correct_index = correctText === 'false' ? 1 : 0;
        return;
      }
      const correctIdx = typeof q.correct_index === 'number' ? q.correct_index : 0;
      const paired = q.options.map((text, idx) => ({
        text,
        isCorrect: idx === correctIdx,
      }));
      let newCorrectIdx = -1;
      let attempts = 0;
      do {
        for (let i = paired.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [paired[i], paired[j]] = [paired[j], paired[i]];
        }
        newCorrectIdx = paired.findIndex((p) => p.isCorrect);
        attempts++;
      } while (newCorrectIdx === runningPrev && paired.length > 1 && attempts < 12);
      runningPrev = newCorrectIdx;
      q.options = paired.map((p) => p.text);
      q.correct_index = newCorrectIdx;
    });
  };

  if (data.presentation?.quiz) {
    shuffleList([data.presentation.quiz]);
  }
  if (data.forum?.quiz) {
    shuffleList([data.forum.quiz]);
  }
  if (data.evidence_drawer?.quiz) {
    shuffleList(data.evidence_drawer.quiz);
  }
  if (Array.isArray(data.records)) {
    data.records.forEach((r) => shuffleList(r.quiz));
  }
  if (data.atlas && Array.isArray(data.atlas.quiz)) {
    shuffleList(data.atlas.quiz);
  }
  if (data.final_quiz && Array.isArray(data.final_quiz.questions)) {
    shuffleList(data.final_quiz.questions);
  }
}