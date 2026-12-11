import type { CareerPathDictionary, CareerTopic } from '@/types/careerPath';
import { DICTIONARY_GENERATOR_PROMPT } from '@/lib/prompts';
import { CAREER_PATH_GENERATOR_PROMPT } from '@/lib/careerPathPrompt';
import { countCareerPathTopics, isCareerPathGuide } from '@/lib/careerPathParser';

/**
 * Builds a single paste-ready prompt combining the Home page's Case Dictionary
 * Generator Prompt (Prompt 01) with a specific Course topic's starter prompt.
 */
export function buildCombinedCasePrompt(
  path: CareerPathDictionary,
  phaseTitle: string,
  topic: CareerTopic
): string {
  return [
    DICTIONARY_GENERATOR_PROMPT,
    '',
    '======================================================================',
    `COURSE TOPIC BRIEF · ${path.path_meta.title.toUpperCase()}`,
    `Module: ${phaseTitle} · Topic ${topic.code}: ${topic.title}`,
    topic.recommended_case_length
      ? `Suggested Case Length: ${topic.recommended_case_length}`
      : null,
    '======================================================================',
    topic.case_study_prompt.trim(),
  ]
    .filter((line) => line !== null)
    .join('\n');
}

/**
 * Builds a single paste-ready prompt combining the Career Path & Curricular Guide
 * Generator Prompt with a specific Course's brief from a Level 1 University Career Path,
 * ready to generate a dedicated Level 2 Individual Course Curricular Guideline JSON.
 */
export function buildCombinedCourseGuidelinePrompt(
  path: CareerPathDictionary,
  trimesterTitle: string,
  course: CareerTopic
): string {
  const objectivesBlock =
    course.learning_objectives && course.learning_objectives.length > 0
      ? `Course Learning Objectives:\n${course.learning_objectives.map((o) => `- ${o}`).join('\n')}`
      : null;

  return [
    CAREER_PATH_GENERATOR_PROMPT,
    '',
    '======================================================================',
    `LEVEL 2 COURSE CURRICULAR GUIDELINE BRIEF · FROM ${path.path_meta.title.toUpperCase()}`,
    `Trimester / Term: ${trimesterTitle}`,
    `Course ${course.code}: ${course.title}`,
    course.estimated_hours ? `Estimated Course Effort: ${course.estimated_hours}` : null,
    course.prerequisites && course.prerequisites.length > 0
      ? `Builds On / Prerequisites: ${course.prerequisites.join(' · ')}`
      : null,
    objectivesBlock,
    '======================================================================',
    course.case_study_prompt.trim(),
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function buildCareerPathSlug(title: string): string {
  return (
    String(title || 'career-path')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'career-path'
  );
}

/**
 * Exports the entire Career Path curriculum—including overview, study strategy,
 * every phase, every topic, and every topic's Case Archive starter prompt—as
 * clean Markdown (.md).
 */
export function buildCareerPathMarkdown(
  path: CareerPathDictionary,
  completedTopics: Set<string>
): string {
  const m = path.path_meta;
  const isDegree = isCareerPathGuide(path);
  const unitPlural = isDegree ? 'courses' : 'topics';
  const groupPlural = isDegree ? 'trimesters' : 'phases';
  const totalTopics = countCareerPathTopics(path);
  const doneCount = completedTopics.size;

  const lines: string[] = [
    `# ${m.title}`,
    m.subtitle ? `> *${m.subtitle}*` : '',
    '',
    `**Document Level:** ${isDegree ? 'University Career Path (Multi-Trimester Courses)' : 'Individual Course Curricular Guideline'}  `,
    `**Field:** ${m.field}  `,
    `**Scope:** ${m.scope_label} (${path.phases.length} ${groupPlural} · ${totalTopics} ${unitPlural})  `,
    `**Target Goal:** ${m.target_goal}  `,
    `**Starting Level:** ${m.starting_level}${m.target_outcome_level ? ` → ${m.target_outcome_level}` : ''}  `,
    m.estimated_total_hours ? `**Estimated Study Time:** ${m.estimated_total_hours}` : '',
    m.estimated_duration ? `**Timeline:** ${m.estimated_duration}` : '',
    m.weekly_pace ? `**Weekly Pace:** ${m.weekly_pace}` : '',
    `**Progress:** ${doneCount}/${totalTopics} ${unitPlural} completed`,
    '',
    '---',
    '',
    '## Curriculum Overview & Study Strategy',
    '',
    path.strategy.executive_summary,
    '',
  ];

  if (path.strategy.prerequisites && path.strategy.prerequisites.length > 0) {
    lines.push('### Prerequisites', '');
    path.strategy.prerequisites.forEach((p) => lines.push(`- ${p}`));
    lines.push('');
  }

  if (path.strategy.how_to_use_with_case_archive) {
    lines.push('### Using This Guide With Case Archive', '', path.strategy.how_to_use_with_case_archive, '');
  }

  if (path.strategy.study_habits && path.strategy.study_habits.length > 0) {
    lines.push('### Recommended Study Habits', '');
    path.strategy.study_habits.forEach((h) => lines.push(`- ${h}`));
    lines.push('');
  }

  if (path.strategy.recommended_tools && path.strategy.recommended_tools.length > 0) {
    lines.push('### Recommended Tools & References', '');
    path.strategy.recommended_tools.forEach((t) => lines.push(`- ${t}`));
    lines.push('');
  }

  lines.push('---', '', '## Chronological Scaffolding & Curriculum Timeline', '');
  lines.push(
    `**Trajectory:** ${m.starting_level} → ${path.phases
      .map((p) => `Phase ${p.number}`)
      .join(' → ')}${path.capstone ? ' → Final Capstone' : ''} → ${
      m.target_outcome_level || 'Curriculum Mastery'
    }`,
    ''
  );
  path.phases.forEach((phase, idx) => {
    const nextPhase = path.phases[idx + 1] ?? null;
    lines.push(
      `### ${idx + 1}. Phase ${phase.number} — ${phase.title}${
        phase.estimated_duration ? ` (${phase.estimated_duration})` : ''
      }`
    );
    phase.topics.forEach((topic) => {
      const checked = completedTopics.has(topic.id) ? 'x' : ' ';
      const timeBit = topic.estimated_hours ? ` · ${topic.estimated_hours}` : '';
      const prereqBit =
        topic.prerequisites && topic.prerequisites.length > 0
          ? ` _(Builds on: ${topic.prerequisites.join('; ')})_`
          : '';
      lines.push(`- [${checked}] **${topic.code} ${topic.title}**${timeBit}${prereqBit}`);
    });
    if (phase.milestone) {
      lines.push(`- **Milestone:** ${phase.milestone}`);
    }
    if (nextPhase) {
      lines.push(`- *↓ Unlocks Phase ${nextPhase.number}: ${nextPhase.title}*`);
    } else if (path.capstone) {
      lines.push(`- *↓ Culminates in Final Capstone: ${path.capstone.title}*`);
    }
    lines.push('');
  });
  if (path.capstone) {
    lines.push(`### ★ Final Capstone — ${path.capstone.title}`, '', path.capstone.description, '');
  }

  path.phases.forEach((phase) => {
    lines.push('---', '');
    lines.push(`## Phase ${phase.number} — ${phase.title}`);
    if (phase.subtitle) lines.push(`*${phase.subtitle}*`);
    if (phase.estimated_duration) lines.push(`**Estimated Duration:** ${phase.estimated_duration}`);
    lines.push('', phase.phase_goal, '');
    if (phase.milestone) {
      lines.push(`> **Phase Milestone:** ${phase.milestone}`, '');
    }

    phase.topics.forEach((topic) => {
      const checked = completedTopics.has(topic.id) ? 'x' : ' ';
      lines.push(`### [${checked}] ${topic.code} · ${topic.title}`);
      const metaBits = [
        topic.estimated_hours ? `Time: ${topic.estimated_hours}` : null,
        topic.difficulty ? `Level: ${topic.difficulty}` : null,
        topic.recommended_case_length ? `Suggested Case Length: ${topic.recommended_case_length}` : null,
      ].filter(Boolean);
      if (metaBits.length > 0) lines.push(`*${metaBits.join(' · ')}*`, '');

      lines.push(topic.why_it_matters, '');

      if (topic.learning_objectives && topic.learning_objectives.length > 0) {
        lines.push('**Learning Objectives:**');
        topic.learning_objectives.forEach((obj) => lines.push(`- ${obj}`));
        lines.push('');
      }
      if (topic.key_concepts && topic.key_concepts.length > 0) {
        lines.push(`**Key Concepts:** ${topic.key_concepts.join(' · ')}`, '');
      }
      if (topic.prerequisites && topic.prerequisites.length > 0) {
        lines.push(`**Prerequisites:** ${topic.prerequisites.join(', ')}`, '');
      }
      if (topic.deliverable) {
        lines.push(`**Practice Deliverable:** ${topic.deliverable}`, '');
      }

      lines.push(
        isDegree
          ? '**Course Curricular Guideline Prompt (pair with the Career Path Generator Prompt to build this course syllabus JSON):**'
          : '**Case Archive Topic Starter Prompt (pair with Prompt 01 on the Home page):**',
        '```text',
        topic.case_study_prompt.trim(),
        '```',
        ''
      );
    });
  });

  if (path.capstone) {
    lines.push('---', '', `## Final Capstone — ${path.capstone.title}`, '', path.capstone.description, '');
    if (path.capstone.deliverables && path.capstone.deliverables.length > 0) {
      lines.push('### Capstone Deliverables', '');
      path.capstone.deliverables.forEach((d) => lines.push(`- ${d}`));
      lines.push('');
    }
    if (path.capstone.career_next_steps && path.capstone.career_next_steps.length > 0) {
      lines.push('### Career Next Steps', '');
      path.capstone.career_next_steps.forEach((s) => lines.push(`- ${s}`));
      lines.push('');
    }
  }

  return lines.filter((line) => line !== undefined).join('\n');
}
