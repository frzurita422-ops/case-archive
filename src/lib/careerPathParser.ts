import type { CareerPathDictionary, CareerPhase, CareerTopic } from '@/types/careerPath';
import { extractJsonString, stripCommentsAndTrailingCommas } from '@/lib/caseParser';

export interface ParsedCareerPathResult {
  parsed: CareerPathDictionary;
  repaired: boolean;
  notes: string[];
}

export function sanitizeAndParseCareerPathJson(raw: string): ParsedCareerPathResult {
  const cleanRaw = String(raw || '').replace(/^\uFEFF/, '').trim();
  try {
    return {
      parsed: JSON.parse(cleanRaw) as CareerPathDictionary,
      repaired: false,
      notes: [],
    };
  } catch {
    // continue with sanitization
  }

  const notes: string[] = [];
  const candidate = extractJsonString(cleanRaw);
  if (candidate !== cleanRaw) {
    notes.push('stripped surrounding commentary/markdown fences');
  }
  try {
    return {
      parsed: JSON.parse(candidate) as CareerPathDictionary,
      repaired: true,
      notes,
    };
  } catch {
    // continue
  }

  const cleaned = stripCommentsAndTrailingCommas(candidate);
  if (cleaned !== candidate) {
    notes.push('removed comments or trailing commas');
  }
  try {
    return {
      parsed: JSON.parse(cleaned) as CareerPathDictionary,
      repaired: true,
      notes,
    };
  } catch (err) {
    if (!cleaned.includes('"') && (cleaned.includes('“') || cleaned.includes('”'))) {
      const quoteFixed = cleaned.replace(/[“”]/g, '"');
      try {
        notes.push('normalized curly structural quotes');
        return {
          parsed: JSON.parse(quoteFixed) as CareerPathDictionary,
          repaired: true,
          notes,
        };
      } catch {
        // fall through
      }
    }
    throw err;
  }
}

export function validateCareerPath(
  data: Partial<CareerPathDictionary> | null | undefined
): string[] {
  const errors: string[] = [];
  if (!data || typeof data !== 'object') {
    return ['Root value must be a JSON object.'];
  }

  if (!data.path_meta || typeof data.path_meta !== 'object') {
    errors.push('Missing "path_meta" object.');
  } else {
    if (!data.path_meta.title || !String(data.path_meta.title).trim()) {
      errors.push('Missing "path_meta.title".');
    }
    if (!data.path_meta.field || !String(data.path_meta.field).trim()) {
      errors.push('Missing "path_meta.field".');
    }
  }

  if (!data.strategy || typeof data.strategy !== 'object' || !data.strategy.executive_summary) {
    errors.push('Missing "strategy.executive_summary".');
  }

  if (!Array.isArray(data.phases) || data.phases.length === 0) {
    errors.push('"phases" must be a non-empty array of curriculum phases.');
  } else {
    data.phases.forEach((phase: Partial<CareerPhase>, pIdx: number) => {
      const pLabel = `phases[${pIdx}] (${phase?.title || 'untitled'})`;
      if (!phase?.title) errors.push(`${pLabel} is missing "title".`);
      if (!Array.isArray(phase?.topics) || phase.topics.length === 0) {
        errors.push(`${pLabel} must contain at least 1 topic in "topics".`);
      } else {
        phase.topics.forEach((topic: Partial<CareerTopic>, tIdx: number) => {
          const tLabel = `${pLabel}.topics[${tIdx}]`;
          if (!topic?.title) errors.push(`${tLabel} is missing "title".`);
          const promptText = String(
            topic?.case_study_prompt || topic?.course_guideline_prompt || ''
          ).trim();
          if (!promptText) {
            errors.push(`${tLabel} (${topic?.title || 'untitled'}) is missing "case_study_prompt".`);
          }
        });
      }
    });
  }

  return errors;
}

/**
 * Ensures every phase and topic has stable IDs and display codes so progress tracking
 * and jump links work reliably even if an AI omits optional IDs.
 */
export function normalizeCareerPath(data: CareerPathDictionary): CareerPathDictionary {
  return {
    ...data,
    path_meta: {
      ...data.path_meta,
      guide_type:
        data.path_meta.guide_type === 'career_path'
          ? 'career_path'
          : 'course_guideline',
      scope_label: data.path_meta.scope_label || formatScopeTierLabel(data.path_meta.scope_tier),
      target_goal: data.path_meta.target_goal || 'Structured subject mastery',
      starting_level: data.path_meta.starting_level || 'Balanced entry',
    },
    strategy: {
      ...data.strategy,
      prerequisites: Array.isArray(data.strategy.prerequisites) ? data.strategy.prerequisites : [],
      study_habits: Array.isArray(data.strategy.study_habits) ? data.strategy.study_habits : [],
      recommended_tools: Array.isArray(data.strategy.recommended_tools)
        ? data.strategy.recommended_tools
        : [],
    },
    phases: data.phases.map((phase, pIdx) => {
      const phaseNum = phase.number || String(pIdx + 1).padStart(2, '0');
      const phaseId = phase.id || `phase_${pIdx + 1}`;
      return {
        ...phase,
        id: phaseId,
        number: phaseNum,
        topics: (phase.topics || []).map((topic, tIdx) => ({
          ...topic,
          id: topic.id || `${phaseId}_topic_${tIdx + 1}`,
          code: topic.code || `${pIdx + 1}.${tIdx + 1}`,
          learning_objectives: Array.isArray(topic.learning_objectives)
            ? topic.learning_objectives
            : [],
          key_concepts: Array.isArray(topic.key_concepts) ? topic.key_concepts : [],
          prerequisites: Array.isArray(topic.prerequisites) ? topic.prerequisites : [],
          case_study_prompt: String(
            topic.case_study_prompt || topic.course_guideline_prompt || ''
          ).trim(),
        })),
      };
    }),
  };
}

export function formatScopeTierLabel(tier?: string): string {
  switch (tier) {
    case 'mini_course':
      return 'Short Course / Sprint';
    case 'focused_course':
      return 'Intermediate Course';
    case 'comprehensive_course':
      return 'Comprehensive Full-Term Course';
    case 'professional_track':
      return 'Career Path · 1–2 Year Trimester Program';
    case 'university_degree':
      return 'Full University Degree · Multi-Year Trimesters';
    default:
      return tier ? String(tier).replace(/_/g, ' ') : 'Curricular Roadmap';
  }
}

export function isCareerPathGuide(data: CareerPathDictionary): boolean {
  return data.path_meta.guide_type === 'career_path';
}

export function countCareerPathTopics(data: CareerPathDictionary): number {
  return data.phases.reduce((sum, phase) => sum + (phase.topics?.length || 0), 0);
}
