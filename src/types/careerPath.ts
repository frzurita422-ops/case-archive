export type CareerScopeTier =
  | 'mini_course'
  | 'focused_course'
  | 'professional_track'
  | 'university_degree';

export type RecommendedCaseLength =
  | 'Brief'
  | 'Normal'
  | 'Very Long'
  | 'Extremely Long';

export interface CareerPathMeta {
  title: string;
  subtitle?: string;
  field: string;
  scope_tier: CareerScopeTier | string;
  scope_label: string;
  target_goal: string;
  starting_level: string;
  target_outcome_level?: string;
  estimated_total_hours?: string;
  estimated_duration?: string;
  weekly_pace?: string;
  study_style?: string;
  generated_date?: string;
}

export interface CareerStrategy {
  executive_summary: string;
  prerequisites?: string[];
  how_to_use_with_case_archive?: string;
  study_habits?: string[];
  recommended_tools?: string[];
}

export interface CareerTopic {
  id: string;
  code: string;
  title: string;
  estimated_hours?: string;
  difficulty?: string;
  why_it_matters: string;
  key_concepts?: string[];
  prerequisites?: string[];
  recommended_case_length?: RecommendedCaseLength | string;
  deliverable?: string;
  /**
   * Short, self-contained topic prompt meant to be paired with Case Archive's
   * main Case Dictionary Generator Prompt (Prompt 01) so the AI knows the exact
   * topic and immediately begins its Step 1 customization interview.
   */
  case_study_prompt: string;
}

export interface CareerPhase {
  id: string;
  number: string;
  title: string;
  subtitle?: string;
  estimated_duration?: string;
  phase_goal: string;
  milestone?: string;
  topics: CareerTopic[];
}

export interface CareerCapstone {
  title: string;
  description: string;
  deliverables?: string[];
  career_next_steps?: string[];
}

export interface CareerPathDictionary {
  path_meta: CareerPathMeta;
  strategy: CareerStrategy;
  phases: CareerPhase[];
  capstone?: CareerCapstone;
}
