import type { CaseDictionary } from '@/types/case';

export type UserRole = 'admin' | 'instructor' | 'user';

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at?: string;
}

export interface InstructorStudentLink {
  id: string;
  instructor_id: string;
  student_id: string;
  assigned_by: string | null;
  created_at: string;
}

export interface CaseStudyMetaRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  emoji: string;
  tags: string[];
  stats: string;
  estimated_time: string;
  record_count: number;
  status: 'draft' | 'published';
  is_public_demo: boolean;
  created_by: string | null;
  created_at: string;
  updated_at?: string;
}

export interface CaseStudyFullRow extends CaseStudyMetaRow {
  payload: CaseDictionary;
}

export interface CaseAssignmentRow {
  id: string;
  case_study_id: string;
  assignee_id: string;
  assigned_by: string | null;
  due_date: string | null;
  notes: string;
  created_at: string;
  case_study?: CaseStudyMetaRow;
  assignee?: Pick<ProfileRow, 'id' | 'email' | 'full_name' | 'role'>;
  assigner?: Pick<ProfileRow, 'id' | 'email' | 'full_name' | 'role'>;
}

export interface PendingDraftInspection {
  rawJson: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  emoji: string;
  tags: string[];
  stats: string;
  estimated_time: string;
  record_count: number;
  is_public_demo: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  description?: string;
  case_study_ids: string[];
}

export interface CourseRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  length_tier: string;
  emoji: string;
  tags: string[];
  estimated_time: string;
  module_count: number;
  activity_count: number;
  modules: CourseModule[];
  status: 'draft' | 'published';
  is_public_demo: boolean;
  created_by: string | null;
  created_at: string;
  updated_at?: string;
}

export interface CourseAssignmentRow {
  id: string;
  course_id: string;
  assignee_id: string;
  assigned_by: string | null;
  due_date: string | null;
  notes: string;
  created_at: string;
  course?: CourseRow;
  assignee?: Pick<ProfileRow, 'id' | 'email' | 'full_name' | 'role'>;
  assigner?: Pick<ProfileRow, 'id' | 'email' | 'full_name' | 'role'>;
}

export type CourseProgressStatus = 'pending' | 'in_progress' | 'completed';

export interface CourseProgressRow {
  id: string;
  course_id: string;
  user_id: string;
  status: CourseProgressStatus;
  opened_at: string | null;
  completed_at: string | null;
  updated_at: string;
}

export interface OutreachLeadRow {
  id: string;
  status: string;
  website: string;
  map: string;
  email: string;
  phone: string;
  notes: string;
  country: string;
  city: string;
  job_summary: string;
  tags: string;
  video_link: string;
  linkedin_link: string;
  other_links: string;
  created_by: string | null;
  created_by_email: string;
  created_at: string;
  updated_at: string;
}

export type ScriptTransitionType = 'none' | 'fade' | 'slide-left' | 'slide-up' | 'zoom' | 'blur';
export type ScriptRevealType = 'none' | 'word-fade' | 'word-pop' | 'typewriter';
export type ScriptOverlayType =
  | 'none'
  | 'grid'
  | 'dots'
  | 'squiggly-grid'
  | 'waves'
  | 'diagonal'
  | 'radial-rings'
  | 'spotlight';

export interface VideoScriptStudioSettings {
  bg?: string;
  overlay?: ScriptOverlayType;
  transition?: ScriptTransitionType;
  reveal?: ScriptRevealType;
  speedMs?: number;
  fontSize?: 'md' | 'lg' | 'xl';
}

export interface VideoScriptSlide {
  id: string;
  text: string;
  section?: string;
  pause?: string;
  bg?: string;
  overlay?: ScriptOverlayType;
  transition?: ScriptTransitionType;
  reveal?: ScriptRevealType;
  speedMs?: number;
}

export interface VideoScriptRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  case_study_id: string | null;
  tone: string;
  language: string;
  slide_count: number;
  estimated_duration: string;
  slides: VideoScriptSlide[];
  studio_settings: VideoScriptStudioSettings;
  status: 'draft' | 'published';
  created_by: string | null;
  created_by_email: string;
  created_at: string;
  updated_at: string;
}

export type PdfTemplateId =
  | 'magazine'
  | 'research'
  | 'math-guide'
  | 'booklet'
  | 'cv'
  | 'whitepaper'
  | 'monograph';

export type PdfHeaderStyle =
  | 'editorial'
  | 'centered'
  | 'accent-bar'
  | 'dark-banner'
  | 'academic'
  | 'cv-clean';

export type PdfFontFamily =
  | 'editorial-serif'
  | 'clean-sans'
  | 'classic-times'
  | 'humanist-sans'
  | 'mono-tech';

export type PdfImageSize = 'small' | 'medium' | 'large' | 'full-bleed';

export type PdfBlockType =
  | 'heading'
  | 'paragraph'
  | 'bullets'
  | 'numbered'
  | 'quote'
  | 'callout'
  | 'formula'
  | 'image'
  | 'divider'
  | 'cv-entry'
  | 'table'
  | 'page-break';

export interface PdfBlock {
  id: string;
  type: PdfBlockType;
  level?: 1 | 2 | 3;
  text?: string;
  title?: string;
  subtitle?: string;
  meta?: string;
  items?: string[];
  align?: 'left' | 'center' | 'right' | 'justify';
  fontSizePt?: number;
  dropCap?: boolean;
  boxed?: boolean;
  spanFull?: boolean;
  dividerStyle?: 'solid' | 'double' | 'dotted' | 'accent-short';
  imageUrl?: string;
  imageSize?: PdfImageSize;
  imageDescription?: string;
  caption?: string;
  columns?: string[];
  rows?: string[][];
}

export interface PdfDocumentSettings {
  columns?: 1 | 2;
  orientation?: 'portrait' | 'landscape';
  pageSize?: 'letter' | 'a4';
  headerStyle?: PdfHeaderStyle;
  fontFamily?: PdfFontFamily;
  fontSizePt?: number;
  accentColor?: string;
  showPageNumbers?: boolean;
  showDate?: boolean;
}

export interface PdfDocumentRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  template: PdfTemplateId;
  doc_settings: PdfDocumentSettings;
  blocks: PdfBlock[];
  status: 'draft' | 'published';
  created_by: string | null;
  created_by_email: string;
  created_at: string;
  updated_at: string;
}
