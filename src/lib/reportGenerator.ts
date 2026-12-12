import type { CaseDictionary, CaseRecord, ForumComment, RecordBlock } from '@/types/case';
import { esc, sanitizeExplanation, targetDisplayName } from '@/lib/formatters';
import { renderMathInElement } from '@/lib/mathRenderer';

export interface ReportContext {
  caseData: CaseDictionary;
  completedCount: number;
  totalSections: number;
  finalAnswers: (number | null)[];
  journalNotes: string;
  nudgesRevealed: number;
  totalAttempts: number;
  totalCorrectAttempts: number;
  clipboardTitle: string;
  getElementById: (id: string) => HTMLElement | null;
}

interface RecordDigest {
  number: string;
  title: string;
  category: string;
  headline: string;
  proseSummaries: string[];
  visualAndDataHighlights: string[];
  absentFeatures: string[];
  practitionerNotes: string[];
  limitations: string[];
  establishes: string;
  doesNotEstablish: string;
  whyItMatters: string;
  concepts: string[];
  quizTakeaways: string[];
}

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const clean = String(raw || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function summarizeBlock(block: RecordBlock, digest: RecordDigest): void {
  switch (block.type) {
    case 'prose': {
      const paras = Array.isArray(block.paragraphs)
        ? block.paragraphs.filter((p) => String(p || '').trim())
        : block.body
          ? [block.body]
          : [];
      if (paras.length > 0) {
        const headingPrefix = block.heading ? `${block.heading}: ` : '';
        // Include up to the first 2 key paragraphs per prose block to keep the digest thorough yet readable
        const chosen = paras.slice(0, 2).join(' ');
        digest.proseSummaries.push(`${headingPrefix}${chosen}`);
      }
      break;
    }
    case 'transition':
      if (block.body) digest.proseSummaries.push(block.body);
      break;
    case 'math_proof': {
      const stepLabels = (block.steps || [])
        .map((s) => [s.label, s.explanation].filter(Boolean).join(' — '))
        .filter(Boolean);
      digest.visualAndDataHighlights.push(
        `Math / Proof (${block.title || 'Derivation'}): ${stepLabels.join(' | ') || 'Step-by-step formal derivation.'}`
      );
      if (block.title) digest.concepts.push(block.title);
      break;
    }
    case 'code':
      digest.visualAndDataHighlights.push(
        `Code Audit (${block.title || block.filename || 'Snippet'}): ${block.caption || 'Source code diagnostic review.'}`
      );
      break;
    case 'chart':
      digest.visualAndDataHighlights.push(
        `Chart (${block.title || block.chart_type || 'Data Visual'}): ${block.caption || block.subtitle || 'Quantitative visualization analyzed in this record.'}`
      );
      break;
    case 'table':
      digest.visualAndDataHighlights.push(
        `Table (${block.title || 'Structured Findings'}): ${block.subtitle || `${block.rows?.length || 0} rows analyzed.`}`
      );
      break;
    case 'comparison_split':
      digest.visualAndDataHighlights.push(
        `Comparison (${block.title || 'Contrast'}): ${block.left_title || 'Side A'} vs. ${block.right_title || 'Side B'}`
      );
      break;
    case 'sequence': {
      const steps = (block.items || [])
        .map((it) => it.title || it.event)
        .filter(Boolean)
        .slice(0, 5);
      if (steps.length > 0) {
        digest.visualAndDataHighlights.push(
          `${block.title || 'Sequence'}: ${steps.join(' → ')}`
        );
      }
      break;
    }
    case 'bullets':
      if (block.tone === 'absent' || /absent/i.test(block.title || '')) {
        digest.absentFeatures.push(...(block.items || []));
      } else if (Array.isArray(block.items) && block.items.length > 0) {
        digest.visualAndDataHighlights.push(
          `${block.title || 'Key Signals'}: ${block.items.slice(0, 4).join('; ')}`
        );
      }
      break;
    case 'callout':
      if (block.style === 'limitation' || /limitation/i.test(block.title || '')) {
        if (block.body) digest.limitations.push(block.body);
      } else if (block.body) {
        digest.practitionerNotes.push(
          block.title ? `${block.title}: ${block.body}` : block.body
        );
      }
      break;
    case 'reading_guide':
      if (block.why_it_matters) digest.whyItMatters = block.why_it_matters;
      if (block.establishes) digest.establishes = block.establishes;
      if (block.does_not_establish) digest.doesNotEstablish = block.does_not_establish;
      if (Array.isArray(block.concepts)) digest.concepts.push(...block.concepts);
      break;
    default:
      break;
  }
}

function buildRecordDigest(rec: CaseRecord): RecordDigest {
  const digest: RecordDigest = {
    number: rec.number || '',
    title: rec.title || 'Record',
    category: rec.category || '',
    headline: rec.headline || '',
    proseSummaries: [],
    visualAndDataHighlights: [],
    absentFeatures: [],
    practitionerNotes: [],
    limitations: [],
    establishes: '',
    doesNotEstablish: '',
    whyItMatters: '',
    concepts: [],
    quizTakeaways: [],
  };

  if (Array.isArray(rec.blocks) && rec.blocks.length > 0) {
    rec.blocks.forEach((b) => summarizeBlock(b, digest));
  } else {
    if (Array.isArray(rec.narrative)) {
      digest.proseSummaries.push(...rec.narrative.slice(0, 3));
    }
    if (Array.isArray(rec.absent_features)) {
      digest.absentFeatures.push(...rec.absent_features);
    }
    if (rec.practitioner_note) digest.practitionerNotes.push(rec.practitioner_note);
    if (rec.record_limitations) digest.limitations.push(rec.record_limitations);
    if (rec.reading_guide) {
      if (rec.reading_guide.why_it_matters) digest.whyItMatters = rec.reading_guide.why_it_matters;
      if (rec.reading_guide.establishes) digest.establishes = rec.reading_guide.establishes;
      if (rec.reading_guide.does_not_establish) {
        digest.doesNotEstablish = rec.reading_guide.does_not_establish;
      }
      if (Array.isArray(rec.reading_guide.concepts)) {
        digest.concepts.push(...rec.reading_guide.concepts);
      }
    }
  }

  (rec.quiz || []).forEach((q) => {
    const exp = sanitizeExplanation(q.explanation || '').trim();
    if (exp) digest.quizTakeaways.push(exp);
  });

  digest.concepts = dedupeStrings(digest.concepts);
  digest.absentFeatures = dedupeStrings(digest.absentFeatures);
  digest.practitionerNotes = dedupeStrings(digest.practitionerNotes);
  digest.limitations = dedupeStrings(digest.limitations);
  return digest;
}

function collectMasterConcepts(d: CaseDictionary, recordDigests: RecordDigest[]): string[] {
  const concepts: string[] = [];
  (d.presentation?.slides || []).forEach((s) => {
    if (s.headline) concepts.push(s.headline);
  });
  (d.atlas?.systems_and_structures || []).forEach((sys) => {
    if (sys.title) concepts.push(sys.title);
  });
  (d.atlas?.compare_and_discriminate || []).forEach((cd) => {
    if (cd.title) concepts.push(cd.title);
  });
  (d.atlas?.core_vocabulary || []).forEach((v) => {
    if (v.term) concepts.push(v.term);
  });
  recordDigests.forEach((r) => {
    concepts.push(...r.concepts);
  });
  (d.case_briefing?.tags || []).forEach((tag) => concepts.push(tag));
  return dedupeStrings(concepts);
}

function flattenForumComments(comments: ForumComment[], out: Array<{ author: string; stance?: string; body: string }> = []) {
  for (const c of comments) {
    out.push({ author: c.author, stance: c.stance, body: c.body });
    if (Array.isArray(c.replies) && c.replies.length > 0) {
      flattenForumComments(c.replies, out);
    }
  }
  return out;
}

export function buildMarkdownReport(ctx: ReportContext): string {
  const {
    caseData: d,
    completedCount,
    totalSections,
    finalAnswers,
    journalNotes,
    nudgesRevealed,
    totalAttempts,
    totalCorrectAttempts,
    clipboardTitle,
  } = ctx;
  const meta = d.archive_meta || {};
  const fq = d.final_quiz;
  const letters = ['A', 'B', 'C', 'D'];
  const totalQ = fq.questions.length;
  const score = fq.questions.reduce(
    (acc, q, i) => acc + (finalAnswers[i] === q.correct_index ? 1 : 0),
    0
  );
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrectAttempts / totalAttempts) * 100) : 0;
  const nudgesTotal = d.journal?.nudges?.length || 0;

  const recordDigests = (d.records || []).map(buildRecordDigest);
  const masterConcepts = collectMasterConcepts(d, recordDigests);

  const lines: string[] = [
    `# Case Post-Mortem & Theoretical Study Summary: ${d.case_briefing.title}`,
    d.case_briefing.subtitle ? `> *${d.case_briefing.subtitle}*` : '',
    '',
    `- **Domain:** ${meta.domain || 'General Study'}`,
    `- **Case Code:** ${meta.case_code || 'CASE-01'}`,
    `- **Completed:** ${new Date().toLocaleString()}`,
    `- **Sections Completed:** ${completedCount} / ${totalSections}`,
    `- **Final Assessment Score:** ${score} / ${totalQ}`,
    `- **Overall Attempt Accuracy:** ${accuracy}% (${totalCorrectAttempts}/${totalAttempts})`,
    `- **Journal Nudges Used:** ${nudgesRevealed} / ${nudgesTotal}`,
    '',
    '---',
    '',
    '## 1. Case Framing & Objective',
    '',
    d.case_briefing.vignette ? `**Opening Scenario:** ${d.case_briefing.vignette}` : '',
    '',
    `**Objective:** ${d.case_briefing.objective || '—'}`,
    '',
    d.case_briefing.why_this_matters
      ? `**Why This Matters:** ${d.case_briefing.why_this_matters}`
      : '',
    '',
  ];

  // Master Theoretical Concepts List (for future deep-dive study)
  if (masterConcepts.length > 0) {
    lines.push(
      '---',
      '',
      '## 2. Master Theoretical Concepts Index (For Deeper Study)',
      '',
      '_Use this consolidated concept inventory to explore any topic further through textbooks, research papers, or new Case Archive investigations:_',
      ''
    );
    masterConcepts.forEach((c) => lines.push(`- **${c}**`));
    lines.push('');
  }

  // 5-Slide Concept Presentation Summary
  if (d.presentation && Array.isArray(d.presentation.slides) && d.presentation.slides.length > 0) {
    lines.push(
      '---',
      '',
      `## 3. Concept Presentation Summary (${d.presentation.title || 'Core Principles'})`,
      ''
    );
    d.presentation.slides.forEach((s, idx) => {
      lines.push(`### Slide ${String(idx + 1).padStart(2, '0')}: ${s.headline}`);
      if (s.subtitle) lines.push(`*${s.subtitle}*`);
      lines.push('', s.body);
      if (s.takeaway) lines.push('', `> **Key Takeaway:** ${s.takeaway}`);
      lines.push('');
    });
    if (d.presentation.quiz?.explanation) {
      lines.push(
        `**Presentation Mastery Synthesis:** ${sanitizeExplanation(d.presentation.quiz.explanation)}`,
        ''
      );
    }
  }

  // Baseline Profile (Clipboard)
  lines.push('---', '', `## 4. ${clipboardTitle}`, '');
  if (d.clipboard?.header) {
    lines.push(`**${d.clipboard.header}**${d.clipboard.subheader ? ` — *${d.clipboard.subheader}*` : ''}`, '');
  }
  (d.clipboard?.rows || []).forEach((r) => lines.push(`- **${r.label}:** ${r.value}`));
  if (d.clipboard?.footer_note) lines.push('', `*Note: ${d.clipboard.footer_note}*`);
  lines.push('');

  // Evidence Records Synthesis
  lines.push('---', '', `## 5. Evidence Records Summary (${recordDigests.length} Records)`, '');
  recordDigests.forEach((rec) => {
    lines.push(
      `### Record ${rec.number}: ${rec.title}${rec.category ? ` (${rec.category})` : ''}`
    );
    if (rec.headline) lines.push(`*${rec.headline}*`, '');
    if (rec.whyItMatters) lines.push(`**Why It Matters:** ${rec.whyItMatters}`, '');
    if (rec.proseSummaries.length > 0) {
      rec.proseSummaries.forEach((p) => lines.push(p, ''));
    }
    if (rec.visualAndDataHighlights.length > 0) {
      lines.push('**Key Data, Models & Artifacts:**');
      rec.visualAndDataHighlights.forEach((h) => lines.push(`- ${h}`));
      lines.push('');
    }
    if (rec.establishes) lines.push(`- **What This Establishes:** ${rec.establishes}`);
    if (rec.doesNotEstablish) lines.push(`- **What This Does NOT Establish:** ${rec.doesNotEstablish}`);
    if (rec.absentFeatures.length > 0) {
      lines.push(`- **Relevant Absent Features:** ${rec.absentFeatures.join(' · ')}`);
    }
    if (rec.practitionerNotes.length > 0) {
      lines.push(`- **Practitioner Insight:** ${rec.practitionerNotes.join(' ')}`);
    }
    if (rec.limitations.length > 0) {
      lines.push(`- **Record Limitations:** ${rec.limitations.join(' ')}`);
    }
    if (rec.concepts.length > 0) {
      lines.push(`- **Concepts Covered:** ${rec.concepts.join(' · ')}`);
    }
    if (rec.quizTakeaways.length > 0) {
      lines.push('', '**Key Conceptual Takeaways (Mastery Check):**');
      rec.quizTakeaways.forEach((t) => lines.push(`- ${t}`));
    }
    lines.push('');
  });

  // Reference Atlas — Theoretical Frameworks & Vocabulary
  if (d.atlas) {
    lines.push('---', '', `## 6. Theoretical Frameworks & Glossary (${d.atlas.title || 'Reference Atlas'})`, '');
    if (d.atlas.orientation) lines.push(d.atlas.orientation, '');

    if (d.atlas.systems_and_structures && d.atlas.systems_and_structures.length > 0) {
      lines.push('### Systems, Mechanisms & Theoretical Structures', '');
      d.atlas.systems_and_structures.forEach((sys) => {
        lines.push(`#### ${sys.title}`, sys.summary, '');
        (sys.key_points || []).forEach((kp) => lines.push(`- ${kp}`));
        lines.push('');
      });
    }

    if (d.atlas.compare_and_discriminate && d.atlas.compare_and_discriminate.length > 0) {
      lines.push('### Compare & Discriminate (Key Distinctions)', '');
      d.atlas.compare_and_discriminate.forEach((cd) => {
        lines.push(`- **${cd.title}:** ${cd.summary}`);
      });
      lines.push('');
    }

    if (d.atlas.core_vocabulary && d.atlas.core_vocabulary.length > 0) {
      lines.push('### Core Vocabulary & Definitions', '');
      d.atlas.core_vocabulary.forEach((v) => {
        lines.push(`- **${v.term}:** ${v.definition}`);
      });
      lines.push('');
    }

    if (d.atlas.safety_reminder) {
      lines.push(`> **Analytical & Safety Reminder:** ${d.atlas.safety_reminder}`, '');
    }
    if (d.atlas.case_application) {
      lines.push(`> **Case Application:** ${d.atlas.case_application}`, '');
    }
  }

  // Collected Visual Exhibits (Evidence Drawer)
  if (Array.isArray(d.image_requests) && d.image_requests.length > 0) {
    lines.push('---', '', '## 7. Collected Visual Exhibits (Evidence Drawer)', '');
    if (d.evidence_drawer?.intro) lines.push(d.evidence_drawer.intro, '');
    d.image_requests.forEach((img, idx) => {
      const targetLbl = targetDisplayName(img.target || 'evidence_drawer');
      lines.push(
        `- **Exhibit ${String(idx + 1).padStart(2, '0')} — ${img.title || 'Visual Artifact'}** _(${targetLbl})_: ${img.caption || 'Visual exhibit reviewed in investigation.'}`
      );
    });
    const drawerExps = (d.evidence_drawer?.quiz || [])
      .map((q) => sanitizeExplanation(q.explanation || '').trim())
      .filter(Boolean);
    if (drawerExps.length > 0) {
      lines.push('', '**Visual Synthesis Takeaways:**');
      drawerExps.forEach((e) => lines.push(`- ${e}`));
    }
    lines.push('');
  }

  // Forum Discussion Summary
  if (d.forum && d.forum.op_post) {
    lines.push(
      '---',
      '',
      `## 8. Peer Debate & Forum Discussion (${d.forum.title || 'Forum Discussion'})`,
      ''
    );
    lines.push(
      `**Original Post (${d.forum.op_post.author}):** ${d.forum.op_post.headline ? `*${d.forum.op_post.headline}* — ` : ''}${d.forum.op_post.body}`,
      ''
    );
    const flatComments = flattenForumComments(d.forum.comments || []);
    if (flatComments.length > 0) {
      lines.push('**Key Peer Arguments & Counterarguments:**');
      flatComments.forEach((c) => {
        lines.push(`- **${c.author}**${c.stance ? ` _[${c.stance}]_` : ''}: ${c.body}`);
      });
      lines.push('');
    }
    if (d.forum.quiz?.explanation) {
      lines.push(
        `**Debate Resolution Takeaway:** ${sanitizeExplanation(d.forum.quiz.explanation)}`,
        ''
      );
    }
  }

  // Personal Investigation Log
  lines.push('---', '', '## 9. Your Investigation Log & Working Notes', '');
  lines.push(
    journalNotes?.trim()
      ? journalNotes.trim()
      : '_No working hypothesis notes were recorded during this session._',
    ''
  );
  if (nudgesRevealed > 0 && d.journal?.nudges?.length) {
    lines.push('### Journal Nudges Consulted', '');
    d.journal.nudges.slice(0, nudgesRevealed).forEach((n, idx) => {
      lines.push(`${idx + 1}. ${n}`);
    });
    lines.push('');
  }
  if (d.journal?.application_and_learning) {
    lines.push('### Application & Learning Takeaway', '', d.journal.application_and_learning, '');
  }

  // Final Case Assessment Breakdown
  lines.push('---', '', `## 10. Final Assessment Breakdown (${score}/${totalQ})`, '');
  fq.questions.forEach((q, idx) => {
    const chosen = finalAnswers[idx];
    const ok = chosen === q.correct_index;
    lines.push(`### Question ${String(idx + 1).padStart(2, '0')} — ${ok ? 'CORRECT' : 'INCORRECT'}`);
    lines.push(q.question);
    lines.push(
      `- **Your Answer:** ${chosen !== null ? `${letters[chosen]}. ${q.options[chosen]}` : 'None'}`
    );
    lines.push(
      `- **Correct Answer:** ${letters[q.correct_index]}. ${q.options[q.correct_index]}`
    );
    if (q.explanation) lines.push(`- **Rationale:** ${sanitizeExplanation(q.explanation)}`);
    lines.push('');
  });

  return lines.join('\n');
}

export function printCaseReport(ctx: ReportContext): void {
  const {
    caseData: d,
    completedCount,
    totalSections,
    finalAnswers,
    journalNotes,
    nudgesRevealed,
    totalAttempts,
    totalCorrectAttempts,
    clipboardTitle,
    getElementById,
  } = ctx;
  const meta = d.archive_meta || {};
  const fq = d.final_quiz;
  const letters = ['A', 'B', 'C', 'D'];
  const totalQ = fq.questions.length;
  const score = fq.questions.reduce(
    (acc, q, i) => acc + (finalAnswers[i] === q.correct_index ? 1 : 0),
    0
  );
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrectAttempts / totalAttempts) * 100) : 0;

  const printEl = getElementById('print-report');
  if (!printEl) return;

  const recordDigests = (d.records || []).map(buildRecordDigest);
  const masterConcepts = collectMasterConcepts(d, recordDigests);

  const conceptsHtml =
    masterConcepts.length > 0
      ? `
        <div class="print-block">
          <div class="micro-label">MASTER THEORETICAL CONCEPTS INDEX · DEEP-DIVE STUDY INVENTORY</div>
          <p style="margin:4px 0 8px; font-size:11px; color:#566860;">All core theoretical concepts, mechanisms, and vocabulary discussed across the slides, records, and atlas:</p>
          <div class="print-pill-row">
            ${masterConcepts.map((c) => `<span class="print-pill">${esc(c)}</span>`).join('')}
          </div>
        </div>
      `
      : '';

  const presentationHtml =
    d.presentation && Array.isArray(d.presentation.slides) && d.presentation.slides.length > 0
      ? `
        <div class="print-section-head">CONCEPT PRESENTATION SUMMARY (${d.presentation.slides.length} SLIDES)</div>
        ${d.presentation.slides
          .map(
            (s, idx) => `
              <div class="print-block">
                <div class="micro-label">SLIDE ${String(idx + 1).padStart(2, '0')} · ${esc(s.headline)}</div>
                ${s.subtitle ? `<div style="font-style:italic; font-size:11.5px; color:#566860; margin-top:2px;">${esc(s.subtitle)}</div>` : ''}
                <p style="margin:5px 0 0;">${esc(s.body)}</p>
                ${s.takeaway ? `<div style="margin-top:5px; padding:5px 8px; background:#edf6f1; border-left:2px solid #25644a; font-size:11px;"><strong>Takeaway:</strong> ${esc(s.takeaway)}</div>` : ''}
              </div>
            `
          )
          .join('')}
        ${
          d.presentation.quiz?.explanation
            ? `<div class="print-block"><strong>Presentation Mastery Synthesis:</strong> ${esc(sanitizeExplanation(d.presentation.quiz.explanation))}</div>`
            : ''
        }
      `
      : '';

  const recordsHtml = `
    <div class="print-section-head">EVIDENCE RECORDS SUMMARY (${recordDigests.length} RECORDS)</div>
    ${recordDigests
      .map(
        (rec) => `
          <div class="print-flow-block">
            <div class="micro-label">RECORD ${esc(rec.number)}${rec.category ? ` · ${esc(rec.category)}` : ''}</div>
            <div style="font-weight:700; font-size:13.5px; margin:3px 0;">${esc(rec.title)}</div>
            ${rec.headline ? `<div style="font-style:italic; color:#566860; margin-bottom:5px;">${esc(rec.headline)}</div>` : ''}
            ${rec.whyItMatters ? `<p style="margin:4px 0;"><strong>Why it matters:</strong> ${esc(rec.whyItMatters)}</p>` : ''}
            ${rec.proseSummaries.map((p) => `<p style="margin:4px 0;">${esc(p)}</p>`).join('')}
            ${
              rec.visualAndDataHighlights.length > 0
                ? `<div style="margin-top:5px;"><strong>Key Data, Models &amp; Artifacts:</strong><ul style="margin:3px 0 0; padding-left:16px;">${rec.visualAndDataHighlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></div>`
                : ''
            }
            ${rec.establishes ? `<div style="margin-top:4px;"><strong>Establishes:</strong> ${esc(rec.establishes)}</div>` : ''}
            ${rec.doesNotEstablish ? `<div style="margin-top:3px;"><strong>Does NOT establish:</strong> ${esc(rec.doesNotEstablish)}</div>` : ''}
            ${rec.absentFeatures.length > 0 ? `<div style="margin-top:4px;"><strong>Relevant Absent Features:</strong> ${esc(rec.absentFeatures.join(' · '))}</div>` : ''}
            ${rec.practitionerNotes.length > 0 ? `<div style="margin-top:4px;"><strong>Practitioner Insight:</strong> ${esc(rec.practitionerNotes.join(' '))}</div>` : ''}
            ${rec.limitations.length > 0 ? `<div style="margin-top:4px;"><strong>Record Limitations:</strong> ${esc(rec.limitations.join(' '))}</div>` : ''}
            ${
              rec.concepts.length > 0
                ? `<div class="print-pill-row" style="margin-top:6px;">${rec.concepts.map((c) => `<span class="print-pill">${esc(c)}</span>`).join('')}</div>`
                : ''
            }
            ${
              rec.quizTakeaways.length > 0
                ? `<div style="margin-top:6px; padding-top:5px; border-top:1px dashed #d2dcd7;"><strong>Key Conceptual Takeaways:</strong><ul style="margin:3px 0 0; padding-left:16px;">${rec.quizTakeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`
                : ''
            }
          </div>
        `
      )
      .join('')}
  `;

  const atlasHtml = d.atlas
    ? `
      <div class="print-section-head">THEORETICAL FRAMEWORKS &amp; GLOSSARY (${esc(d.atlas.title || 'REFERENCE ATLAS')})</div>
      ${d.atlas.orientation ? `<div class="print-block"><div class="micro-label">ORIENTATION</div><p style="margin:4px 0 0;">${esc(d.atlas.orientation)}</p></div>` : ''}
      ${(d.atlas.systems_and_structures || [])
        .map(
          (sys) => `
            <div class="print-block">
              <div style="font-weight:700; font-size:13px;">${esc(sys.title)}</div>
              <p style="margin:4px 0 0;">${esc(sys.summary)}</p>
              ${sys.key_points?.length ? `<ul style="margin:4px 0 0; padding-left:16px;">${sys.key_points.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
            </div>
          `
        )
        .join('')}
      ${
        d.atlas.compare_and_discriminate?.length
          ? `
            <div class="print-block">
              <div class="micro-label">COMPARE &amp; DISCRIMINATE</div>
              ${d.atlas.compare_and_discriminate.map((cd) => `<div style="margin-top:5px;"><strong>${esc(cd.title)}:</strong> ${esc(cd.summary)}</div>`).join('')}
            </div>
          `
          : ''
      }
      ${
        d.atlas.core_vocabulary?.length
          ? `
            <div class="print-flow-block">
              <div class="micro-label">CORE VOCABULARY &amp; DEFINITIONS</div>
              ${d.atlas.core_vocabulary.map((v) => `<div style="margin-top:4px;"><strong>${esc(v.term)}:</strong> ${esc(v.definition)}</div>`).join('')}
            </div>
          `
          : ''
      }
      ${
        d.atlas.safety_reminder || d.atlas.case_application
          ? `
            <div class="print-block">
              ${d.atlas.safety_reminder ? `<div><strong>Analytical &amp; Safety Reminder:</strong> ${esc(d.atlas.safety_reminder)}</div>` : ''}
              ${d.atlas.case_application ? `<div style="margin-top:5px;"><strong>Case Application:</strong> ${esc(d.atlas.case_application)}</div>` : ''}
            </div>
          `
          : ''
      }
    `
    : '';

  const exhibitsHtml =
    Array.isArray(d.image_requests) && d.image_requests.length > 0
      ? `
        <div class="print-section-head">COLLECTED VISUAL EXHIBITS (EVIDENCE DRAWER)</div>
        <div class="print-block">
          ${d.evidence_drawer?.intro ? `<p style="margin:0 0 6px;">${esc(d.evidence_drawer.intro)}</p>` : ''}
          ${d.image_requests
            .map(
              (img, idx) =>
                `<div style="margin-top:5px;"><strong>Exhibit ${String(idx + 1).padStart(2, '0')} — ${esc(img.title || 'Visual Artifact')}</strong> <em>(${esc(targetDisplayName(img.target || 'evidence_drawer'))})</em>: ${esc(img.caption || '')}</div>`
            )
            .join('')}
        </div>
      `
      : '';

  const forumHtml =
    d.forum && d.forum.op_post
      ? (() => {
          const flatComments = flattenForumComments(d.forum.comments || []);
          return `
            <div class="print-section-head">PEER DEBATE &amp; FORUM DISCUSSION SUMMARY</div>
            <div class="print-flow-block">
              <div class="micro-label">ORIGINAL POST · ${esc(d.forum.op_post.author)}</div>
              ${d.forum.op_post.headline ? `<div style="font-weight:700; margin:3px 0;">${esc(d.forum.op_post.headline)}</div>` : ''}
              <p style="margin:3px 0 0;">${esc(d.forum.op_post.body)}</p>
              ${
                flatComments.length > 0
                  ? `<div style="margin-top:7px;"><strong>Key Thread Arguments:</strong><ul style="margin:3px 0 0; padding-left:16px;">${flatComments
                      .map(
                        (c) =>
                          `<li><strong>${esc(c.author)}</strong>${c.stance ? ` <em>[${esc(c.stance)}]</em>` : ''}: ${esc(c.body)}</li>`
                      )
                      .join('')}</ul></div>`
                  : ''
              }
              ${
                d.forum.quiz?.explanation
                  ? `<div style="margin-top:6px; padding:5px 8px; background:#edf6f1; border-left:2px solid #25644a;"><strong>Resolution Takeaway:</strong> ${esc(sanitizeExplanation(d.forum.quiz.explanation))}</div>`
                  : ''
              }
            </div>
          `;
        })()
      : '';

  printEl.innerHTML = `
    <div style="border-bottom:2px solid #14261f; padding-bottom:10px; margin-bottom:14px;">
      <div class="micro-label">${esc(meta.brand_title || 'CASE ARCHIVE')} · ${esc(meta.domain || 'CASE STUDY')} · ${esc(meta.case_code || '01')}</div>
      <h1 class="print-heading">${esc(d.case_briefing.title)} — Session Post-Mortem &amp; Study Summary</h1>
      <div style="font-size:11.5px; color:#5d6e66;">Generated ${esc(new Date().toLocaleString())} · Final Score: <strong>${score}/${totalQ}</strong> · Overall Accuracy: <strong>${accuracy}%</strong> · Sections: <strong>${completedCount}/${totalSections}</strong></div>
    </div>

    <div class="print-block">
      <div class="micro-label">CASE FRAMING &amp; OBJECTIVE</div>
      ${d.case_briefing.vignette ? `<p style="margin:4px 0 6px;"><strong>Scenario:</strong> ${esc(d.case_briefing.vignette)}</p>` : ''}
      <p style="margin:0 0 6px;"><strong>Objective:</strong> ${esc(d.case_briefing.objective || '')}</p>
      ${d.case_briefing.why_this_matters ? `<p style="margin:0;"><strong>Why This Matters:</strong> ${esc(d.case_briefing.why_this_matters)}</p>` : ''}
    </div>

    ${conceptsHtml}

    <div class="print-block">
      <div class="micro-label">${esc(clipboardTitle)}</div>
      ${d.clipboard?.header ? `<div style="font-weight:700; margin-top:4px;">${esc(d.clipboard.header)}${d.clipboard.subheader ? ` — <span style="font-weight:400; color:#566860;">${esc(d.clipboard.subheader)}</span>` : ''}</div>` : ''}
      ${(d.clipboard?.rows || []).map((r) => `<div style="margin-top:4px;"><strong>${esc(r.label)}:</strong> ${esc(r.value)}</div>`).join('')}
      ${d.clipboard?.footer_note ? `<div style="margin-top:6px; font-size:10.5px; color:#566860;">${esc(d.clipboard.footer_note)}</div>` : ''}
    </div>

    ${presentationHtml}
    ${recordsHtml}
    ${atlasHtml}
    ${exhibitsHtml}
    ${forumHtml}

    <div class="print-section-head">YOUR PERSONAL INVESTIGATION LOG</div>
    <div class="print-block">
      <div class="micro-label">WORKING HYPOTHESIS NOTES</div>
      <p style="margin:5px 0 0; white-space:pre-wrap;">${esc(journalNotes?.trim() || 'No working hypothesis notes recorded.')}</p>
      ${
        nudgesRevealed > 0 && d.journal?.nudges?.length
          ? `<div style="margin-top:7px;"><strong>Nudges Consulted:</strong><ol style="margin:3px 0 0; padding-left:18px;">${d.journal.nudges
              .slice(0, nudgesRevealed)
              .map((n) => `<li>${esc(n)}</li>`)
              .join('')}</ol></div>`
          : ''
      }
      ${
        d.journal?.application_and_learning
          ? `<div style="margin-top:7px; padding-top:6px; border-top:1px dashed #d2dcd7;"><strong>Application &amp; Learning Takeaway:</strong> ${esc(d.journal.application_and_learning)}</div>`
          : ''
      }
    </div>

    <div class="print-section-head">FINAL ASSESSMENT BREAKDOWN (${score}/${totalQ})</div>
    <div>
      ${fq.questions
        .map((q, idx) => {
          const chosen = finalAnswers[idx];
          const ok = chosen === q.correct_index;
          return `
            <div class="print-block">
              <div class="micro-label">QUESTION ${String(idx + 1).padStart(2, '0')} · ${ok ? 'CORRECT' : 'INCORRECT'}</div>
              <div style="font-weight:600; margin:4px 0 6px;">${esc(q.question)}</div>
              <div><strong>Your answer:</strong> ${chosen !== null ? `${letters[chosen]}. ${esc(q.options[chosen])}` : 'None'}</div>
              <div><strong>Correct answer:</strong> ${letters[q.correct_index]}. ${esc(q.options[q.correct_index])}</div>
              ${q.explanation ? `<div style="margin-top:4px; color:#34473f;"><strong>Rationale:</strong> ${esc(sanitizeExplanation(q.explanation))}</div>` : ''}
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  renderMathInElement(printEl);

  const prevTitle = document.title;
  const slug = (meta.case_code || d.case_briefing.title || 'case')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52);
  document.title = `${slug}-post-mortem-study-summary`;
  window.print();
  window.setTimeout(() => {
    document.title = prevTitle;
  }, 300);
}
