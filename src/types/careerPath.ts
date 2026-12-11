export type CareerGuideType = 'career_path' | 'course_guideline';

export type CareerScopeTier =
  | 'mini_course'
  | 'focused_course'
  | 'comprehensive_course'
  | 'professional_track'
  | 'university_degree';

export type RecommendedCaseLength =
  | 'Brief'
  | 'Normal'
  | 'Very Long'
  | 'Extremely Long';

export interface CareerPathMeta {
  guide_type?: CareerGuideType;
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
  learning_objectives?: string[];
  key_concepts?: string[];
  prerequisites?: string[];
  recommended_case_length?: RecommendedCaseLength | string;
  deliverable?: string;
  /**
   * For a Level 1 University Career Path (guide_type: "career_path"):
   *   Self-contained Course Curricular Guideline starter prompt meant to be paired
   *   with the Career Path Generator Prompt to build a dedicated Course syllabus JSON.
   * For a Level 2 Course Curricular Guideline (guide_type: "course_guideline"):
   *   Self-contained Topic starter prompt meant to be paired with Case Archive's
   *   main Case Dictionary Generator Prompt (Prompt 01) on the Home page.
   */
  case_study_prompt: string;
  /** Optional alias accepted by parser and normalized into case_study_prompt */
  course_guideline_prompt?: string;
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
