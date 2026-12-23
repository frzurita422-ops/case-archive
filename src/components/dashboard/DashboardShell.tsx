'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import '@/components/dashboard/dashboard.css';
import { BrandWordmark } from '@/components/BrandWordmark';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { loadGlobalTheme } from '@/lib/globalTheme';
import { AdminUsersPanel } from '@/components/dashboard/AdminUsersPanel';
import { AdminOutreachPanel } from '@/components/dashboard/AdminOutreachPanel';
import { ScriptStudioPanel } from '@/components/dashboard/ScriptStudioPanel';
import { MagazineStudioPanel } from '@/components/dashboard/MagazineStudioPanel';
import { PdfMergerPanel } from '@/components/dashboard/PdfMergerPanel';
import { PromoBannerCarousel } from '@/components/dashboard/PromoBannerCarousel';
import { OpportunitiesPanel } from '@/components/dashboard/OpportunitiesPanel';
import { AdminCaseCreatorPage } from '@/components/dashboard/AdminCaseCreatorModal';
import { AssignCaseModal } from '@/components/dashboard/AssignCaseModal';
import { AssignCourseModal } from '@/components/dashboard/AssignCourseModal';
import { CourseStudioPanel } from '@/components/dashboard/CourseStudioPanel';
import { CourseViewerPanel } from '@/components/dashboard/CourseViewerPanel';
import type {
  CaseAssignmentRow,
  CaseStudyMetaRow,
  CourseAssignmentRow,
  CourseProgressRow,
  CourseProgressStatus,
  CourseRow,
  InstructorStudentLink,
  MagazineRow,
  OutreachLeadRow,
  ProfileRow,
  UserRole,
  VideoScriptRow,
} from '@/types/saas';

type DashboardTab =
  | 'home'
  | 'cases'
  | 'courses'
  | 'course-studio'
  | 'course-view'
  | 'create-case'
  | 'library'
  | 'users'
  | 'assignments'
  | 'outreach'
  | 'scripts'
  | 'magazines'
  | 'merge-pdf'
  | 'opportunities'
  | 'students';

const VALID_DASHBOARD_TABS: DashboardTab[] = [
  'home',
  'cases',
  'courses',
  'course-studio',
  'course-view',
  'create-case',
  'library',
  'users',
  'assignments',
  'outreach',
  'scripts',
  'magazines',
  'merge-pdf',
  'opportunities',
  'students',
];

function syncUrlTab(
  tab: DashboardTab,
  opts?: { courseId?: string | null; fromTab?: string | null }
) {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams();
  if (tab !== 'home') {
    params.set('tab', tab);
  }
  if (tab === 'course-view' && opts?.courseId) {
    params.set('course', opts.courseId);
    if (opts.fromTab) params.set('fromTab', opts.fromTab);
  }
  const qs = params.toString();
  const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
  window.history.replaceState(window.history.state, '', nextUrl);
}

const TABLE_PAGE_SIZE = 10;
const LIB_PAGE_SIZE = 18;

export function DashboardShell() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [emailConfirmed, setEmailConfirmed] = useState<boolean>(true);
  const [confirmBannerDismissed, setConfirmBannerDismissed] = useState<boolean>(false);
  const [resendingEmail, setResendingEmail] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('home');
  const [isDesktop, setIsDesktop] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [viewAsRole, setViewAsRole] = useState<UserRole>('admin');

  // Data collections
  const [cases, setCases] = useState<CaseStudyMetaRow[]>([]);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [assignments, setAssignments] = useState<CaseAssignmentRow[]>([]);
  const [courseAssignments, setCourseAssignments] = useState<CourseAssignmentRow[]>([]);
  const [courseProgress, setCourseProgress] = useState<CourseProgressRow[]>([]);
  const [favoriteCaseIds, setFavoriteCaseIds] = useState<Set<string>>(() => new Set());
  const [outreachLeads, setOutreachLeads] = useState<OutreachLeadRow[]>([]);
  const [scripts, setScripts] = useState<VideoScriptRow[]>([]);
  const [magazines, setMagazines] = useState<MagazineRow[]>([]);
  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [instructorLinks, setInstructorLinks] = useState<InstructorStudentLink[]>([]);
  const [linkedStudents, setLinkedStudents] = useState<ProfileRow[]>([]);
  const [hasAdminSecretKey, setHasAdminSecretKey] = useState(true);

  // UI filters & modals
  const [caseSearch, setCaseSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Topics');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  const [courseCategoryFilter, setCourseCategoryFilter] = useState('All Topics');
  const [courseStatusFilter, setCourseStatusFilter] = useState<'all' | CourseProgressStatus>('all');
  const [myAssignmentsTab, setMyAssignmentsTab] = useState<'cases' | 'courses'>('cases');
  const [coursesHubPage, setCoursesHubPage] = useState(1);
  const [tablePage, setTablePage] = useState(1);
  const [assignTablePage, setAssignTablePage] = useState(1);
  const [courseAssignTablePage, setCourseAssignTablePage] = useState(1);
  const [studentsTablePage, setStudentsTablePage] = useState(1);
  const [libPage, setLibPage] = useState(1);
  const [creatorReturnTab, setCreatorReturnTab] = useState<'cases' | 'library'>('cases');
  const [viewingCourse, setViewingCourse] = useState<CourseRow | null>(null);
  const [courseViewerReturnTab, setCourseViewerReturnTab] = useState<
    'courses' | 'course-studio' | 'assignments'
  >('courses');
  const [assignTarget, setAssignTarget] = useState<CaseStudyMetaRow | null>(null);
  const [assignCourseTarget, setAssignCourseTarget] = useState<CourseRow | null>(null);
  const [banner, setBanner] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Instructor Create User form state
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentPassword, setNewStudentPassword] = useState('');
  const [creatingStudent, setCreatingStudent] = useState(false);

  const loadAll = useCallback(async (isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meJson = await meRes.json();
      if (!meJson.profile) {
        setProfile(null);
        return;
      }
      const currentProfile = meJson.profile as ProfileRow;
      setProfile(currentProfile);
      setEmailConfirmed(Boolean(meJson.emailConfirmed));
      if (isInitial) {
        setActiveTab('home');
      }

      const [
        casesRes,
        coursesRes,
        assignRes,
        courseAssignRes,
        courseProgRes,
        favsRes,
        adminUsersRes,
        outreachRes,
        scriptsRes,
        magazinesRes,
      ] = await Promise.all([
        fetch('/api/case-studies', { cache: 'no-store' }),
        fetch('/api/courses', { cache: 'no-store' }),
        fetch('/api/assignments', { cache: 'no-store' }),
        fetch('/api/course-assignments', { cache: 'no-store' }),
        fetch('/api/course-progress', { cache: 'no-store' }),
        fetch('/api/case-favorites', { cache: 'no-store' }),
        currentProfile.role === 'admin'
          ? fetch('/api/admin/users', { cache: 'no-store' })
          : Promise.resolve(null),
        fetch('/api/admin/outreach', { cache: 'no-store' }),
        fetch('/api/scripts', { cache: 'no-store' }),
        fetch('/api/magazines', { cache: 'no-store' }),
      ]);

      let loadedCases: CaseStudyMetaRow[] = [];
      if (casesRes.ok) {
        const cj = await casesRes.json();
        loadedCases = cj.items ?? [];
        setCases(loadedCases);
      }
      let loadedCourses: CourseRow[] = [];
      if (coursesRes.ok) {
        const crj = await coursesRes.json();
        loadedCourses = crj.items ?? [];
        setCourses(loadedCourses);
      }
      if (assignRes.ok) {
        const aj = await assignRes.json();
        setAssignments(aj.assignments ?? []);
        setLinkedStudents(aj.linkedStudents ?? []);
        if (currentProfile.role === 'instructor') {
          setInstructorLinks(aj.instructorLinks ?? []);
        }
      }
      if (courseAssignRes.ok) {
        const caj = await courseAssignRes.json();
        setCourseAssignments(caj.courseAssignments ?? []);
      }
      if (courseProgRes.ok) {
        const cpj = await courseProgRes.json();
        setCourseProgress(cpj.progress ?? []);
      }
      if (favsRes.ok) {
        const fj = await favsRes.json();
        setFavoriteCaseIds(new Set<string>(fj.favoriteIds ?? []));
      }
      if (adminUsersRes && adminUsersRes.ok) {
        const uj = await adminUsersRes.json();
        setUsers(uj.users ?? []);
        setInstructorLinks(uj.instructorLinks ?? []);
        setHasAdminSecretKey(Boolean(uj.hasAdminSecretKey));
      }
      if (outreachRes && outreachRes.ok) {
        const oj = await outreachRes.json();
        setOutreachLeads(oj.items ?? []);
      }
      if (scriptsRes && scriptsRes.ok) {
        const sj = await scriptsRes.json();
        setScripts(sj.items ?? []);
      }
      if (magazinesRes && magazinesRes.ok) {
        const mj = await magazinesRes.json();
        setMagazines(mj.items ?? []);
      }

      // Restore active tab / course on refresh or when returning from Case Studio, and handle ?assign=<caseId>
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const assignCaseId = params.get('assign');
        if (assignCaseId) {
          const found = loadedCases.find((c) => c.id === assignCaseId);
          if (found) setAssignTarget(found);
          params.delete('assign');
          const clean = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`;
          window.history.replaceState(window.history.state, '', clean);
        }

        if (isInitial) {
          const rawTab = params.get('tab') as DashboardTab | null;
          if (rawTab && VALID_DASHBOARD_TABS.includes(rawTab)) {
            const role = currentProfile.role;
            const isAllowed =
              (rawTab === 'users' && role === 'admin') ||
              (rawTab === 'students' && role === 'instructor') ||
              ((rawTab === 'cases' || rawTab === 'course-studio' || rawTab === 'create-case') &&
                (role === 'admin' || role === 'instructor')) ||
              (rawTab === 'opportunities' && role !== 'instructor') ||
              ![
                'users',
                'students',
                'cases',
                'course-studio',
                'create-case',
                'opportunities',
              ].includes(rawTab);

            if (isAllowed) {
              if (rawTab === 'course-view') {
                const courseParam = params.get('course');
                const matchedCourse = courseParam
                  ? loadedCourses.find((cr) => cr.id === courseParam || cr.slug === courseParam)
                  : null;
                if (matchedCourse) {
                  setViewingCourse(matchedCourse);
                  const fromTabParam = params.get('fromTab');
                  if (
                    fromTabParam === 'courses' ||
                    fromTabParam === 'course-studio' ||
                    fromTabParam === 'assignments'
                  ) {
                    setCourseViewerReturnTab(fromTabParam);
                  }
                  setActiveTab('course-view');
                } else {
                  setActiveTab('courses');
                  syncUrlTab('courses');
                }
              } else {
                setActiveTab(rawTab);
              }
            } else {
              setActiveTab('home');
              syncUrlTab('home');
            }
          }
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadGlobalTheme('clinical-sage');
    const t = window.setTimeout(() => {
      void loadAll(true);
    }, 0);
    return () => window.clearTimeout(t);
  }, [loadAll]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncViewport = (matches: boolean) => {
      setIsDesktop(matches);
      setDrawerOpen(matches);
    };
    syncViewport(mq.matches);
    const onChange = (e: MediaQueryListEvent) => syncViewport(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!drawerOpen || isDesktop) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, isDesktop]);

  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => setBanner(null), 2600);
    return () => window.clearTimeout(timer);
  }, [banner]);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setProfile(null);
    setActiveTab('home');
    router.replace('/dashboard');
    router.refresh();
  };

  const handleResendConfirmation = async () => {
    if (!profile) return;
    setResendingEmail(true);
    setBanner(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const emailRedirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback?next=/dashboard`
          : undefined;
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: profile.email,
        options: { emailRedirectTo },
      });
      if (error) {
        setBanner({ type: 'error', text: error.message });
      } else {
        setBanner({
          type: 'ok',
          text: `Confirmation email resent to ${profile.email}. Check your inbox!`,
        });
      }
    } finally {
      setResendingEmail(false);
    }
  };

  const handleInstructorCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingStudent(true);
    setBanner(null);
    try {
      const res = await fetch('/api/instructor/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: newStudentName.trim(),
          email: newStudentEmail.trim(),
          password: newStudentPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'error', text: json.error || 'Could not create user.' });
        return;
      }
      setNewStudentName('');
      setNewStudentEmail('');
      setNewStudentPassword('');
      await loadAll(false);
      setBanner({
        type: 'ok',
        text: `Created user ${json.user?.email} and linked to your roster.`,
      });
    } finally {
      setCreatingStudent(false);
    }
  };

  const handleDeleteCase = async (item: CaseStudyMetaRow) => {
    if (!window.confirm(`Delete "${item.title}" from the database permanently?`)) return;
    setBusyId(item.id);
    setBanner(null);
    try {
      const res = await fetch(`/api/case-studies/${item.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'error', text: json.error || 'Could not delete Case Study.' });
        return;
      }
      setCases((prev) => prev.filter((c) => c.id !== item.id));
      setBanner({ type: 'ok', text: `Deleted "${item.title}".` });
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePublish = async (item: CaseStudyMetaRow) => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    setBusyId(item.id);
    setBanner(null);
    try {
      const res = await fetch(`/api/case-studies/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'error', text: json.error || 'Could not update status.' });
        return;
      }
      setCases((prev) => prev.map((c) => (c.id === item.id ? { ...c, status: nextStatus } : c)));
      setBanner({
        type: 'ok',
        text:
          nextStatus === 'published'
            ? `Published "${item.title}" to the Library.`
            : `Moved "${item.title}" back to Draft.`,
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveAssignment = async (assignmentId: string) => {
    setBusyId(assignmentId);
    setBanner(null);
    try {
      const res = await fetch(`/api/assignments?id=${encodeURIComponent(assignmentId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const json = await res.json();
        setBanner({ type: 'error', text: json.error || 'Could not remove assignment.' });
        return;
      }
      setAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
      setBanner({ type: 'ok', text: 'Assignment removed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveCourseAssignment = async (assignmentId: string) => {
    setBusyId(assignmentId);
    setBanner(null);
    try {
      const res = await fetch(`/api/course-assignments?id=${encodeURIComponent(assignmentId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const json = await res.json();
        setBanner({ type: 'error', text: json.error || 'Could not remove course assignment.' });
        return;
      }
      setCourseAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
      setBanner({ type: 'ok', text: 'Course assignment removed.' });
    } finally {
      setBusyId(null);
    }
  };

  const progressLookup = useMemo(() => {
    const map = new Map<string, CourseProgressStatus>();
    for (const row of courseProgress) {
      map.set(`${row.user_id}:${row.course_id}`, row.status);
    }
    return map;
  }, [courseProgress]);

  const getCourseProgress = useCallback(
    (courseId: string, userId?: string): CourseProgressStatus => {
      const uid = userId || profile?.id;
      if (!uid) return 'pending';
      return progressLookup.get(`${uid}:${courseId}`) || 'pending';
    },
    [progressLookup, profile]
  );

  const handleUpdateCourseProgress = async (
    courseId: string,
    nextStatus: CourseProgressStatus
  ) => {
    if (!profile) return;
    // Optimistic update
    setCourseProgress((prev) => {
      const idx = prev.findIndex((p) => p.course_id === courseId && p.user_id === profile.id);
      const now = new Date().toISOString();
      const updated: CourseProgressRow = {
        id: idx >= 0 ? prev[idx].id : `temp-${courseId}`,
        course_id: courseId,
        user_id: profile.id,
        status: nextStatus,
        opened_at: nextStatus === 'pending' ? null : now,
        completed_at: nextStatus === 'completed' ? now : null,
        updated_at: now,
      };
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [updated, ...prev];
    });

    try {
      const res = await fetch('/api/course-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course_id: courseId, status: nextStatus }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.item) {
          setCourseProgress((prev) => {
            const filtered = prev.filter(
              (p) => !(p.course_id === courseId && p.user_id === profile.id)
            );
            return [json.item as CourseProgressRow, ...filtered];
          });
        }
      }
    } catch {
      // Keep optimistic state on transient error
    }
  };

  const handleToggleFavorite = async (caseStudyId: string) => {
    const currentlyFav = favoriteCaseIds.has(caseStudyId);
    const nextFav = !currentlyFav;
    setFavoriteCaseIds((prev) => {
      const next = new Set(prev);
      if (nextFav) next.add(caseStudyId);
      else next.delete(caseStudyId);
      return next;
    });
    try {
      await fetch('/api/case-favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ case_study_id: caseStudyId, favorited: nextFav }),
      });
    } catch {
      // Revert on network error
      setFavoriteCaseIds((prev) => {
        const next = new Set(prev);
        if (currentlyFav) next.add(caseStudyId);
        else next.delete(caseStudyId);
        return next;
      });
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>(['All Topics']);
    for (const c of cases) if (c.category) set.add(c.category);
    return Array.from(set);
  }, [cases]);

  const courseCategories = useMemo(() => {
    const set = new Set<string>(['All Topics']);
    for (const cr of courses) if (cr.category) set.add(cr.category);
    return Array.from(set);
  }, [courses]);

  const filteredCases = useMemo(() => {
    const q = caseSearch.trim().toLowerCase();
    return cases.filter((c) => {
      if (categoryFilter !== 'All Topics' && c.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q)
      );
    });
  }, [cases, caseSearch, categoryFilter]);

  const publishedCases = useMemo(
    () => filteredCases.filter((c) => c.status === 'published'),
    [filteredCases]
  );

  const libraryCases = useMemo(
    () =>
      favoritesOnly
        ? publishedCases.filter((c) => favoriteCaseIds.has(c.id))
        : publishedCases,
    [publishedCases, favoritesOnly, favoriteCaseIds]
  );

  const filteredPublishedCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    return courses.filter((cr) => {
      if (cr.status !== 'published') return false;
      if (courseCategoryFilter !== 'All Topics' && cr.category !== courseCategoryFilter) return false;
      if (courseStatusFilter !== 'all' && getCourseProgress(cr.id) !== courseStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        cr.title.toLowerCase().includes(q) ||
        cr.subtitle.toLowerCase().includes(q) ||
        cr.category.toLowerCase().includes(q) ||
        cr.level.toLowerCase().includes(q) ||
        cr.length_tier.toLowerCase().includes(q)
      );
    });
  }, [courses, courseSearch, courseCategoryFilter, courseStatusFilter, getCourseProgress]);

  // Assignments directly TO the current user/instructor
  const myDirectAssignments = useMemo(() => {
    if (!profile) return [];
    return assignments.filter((a) => a.assignee_id === profile.id);
  }, [assignments, profile]);

  const myDirectCourseAssignments = useMemo(() => {
    if (!profile) return [];
    return courseAssignments.filter((a) => a.assignee_id === profile.id);
  }, [courseAssignments, profile]);

  // Course IDs assigned to this instructor (so they can forward-assign them to their linked students)
  const instructorAssignableCourseIds = useMemo(() => {
    return new Set(myDirectCourseAssignments.map((a) => a.course_id));
  }, [myDirectCourseAssignments]);

  // Assignments this instructor sent to their linked students
  const instructorSentAssignments = useMemo(() => {
    if (!profile) return [];
    return assignments.filter((a) => a.assignee_id !== profile.id);
  }, [assignments, profile]);

  const instructorSentCourseAssignments = useMemo(() => {
    if (!profile) return [];
    return courseAssignments.filter((a) => a.assignee_id !== profile.id);
  }, [courseAssignments, profile]);

  // Pagination helpers (10 per page for all Dashboard tables; Library stays at 18)

  const assignTotalPages = Math.max(1, Math.ceil(assignments.length / TABLE_PAGE_SIZE));
  const safeAssignPage = Math.min(assignTablePage, assignTotalPages);
  const pagedAssignments = assignments.slice(
    (safeAssignPage - 1) * TABLE_PAGE_SIZE,
    safeAssignPage * TABLE_PAGE_SIZE
  );

  const courseAssignTotalPages = Math.max(1, Math.ceil(courseAssignments.length / TABLE_PAGE_SIZE));
  const safeCourseAssignPage = Math.min(courseAssignTablePage, courseAssignTotalPages);
  const pagedCourseAssignments = courseAssignments.slice(
    (safeCourseAssignPage - 1) * TABLE_PAGE_SIZE,
    safeCourseAssignPage * TABLE_PAGE_SIZE
  );

  const myDirectAssignTotalPages = Math.max(1, Math.ceil(myDirectAssignments.length / TABLE_PAGE_SIZE));
  const safeMyDirectAssignPage = Math.min(assignTablePage, myDirectAssignTotalPages);
  const pagedMyDirectAssignments = myDirectAssignments.slice(
    (safeMyDirectAssignPage - 1) * TABLE_PAGE_SIZE,
    safeMyDirectAssignPage * TABLE_PAGE_SIZE
  );

  const myDirectCourseAssignTotalPages = Math.max(
    1,
    Math.ceil(myDirectCourseAssignments.length / TABLE_PAGE_SIZE)
  );
  const safeMyDirectCourseAssignPage = Math.min(
    courseAssignTablePage,
    myDirectCourseAssignTotalPages
  );
  const pagedMyDirectCourseAssignments = myDirectCourseAssignments.slice(
    (safeMyDirectCourseAssignPage - 1) * TABLE_PAGE_SIZE,
    safeMyDirectCourseAssignPage * TABLE_PAGE_SIZE
  );

  // Linked students for Instructor view (also resolves cleanly when Admin toggles Instructor Preview)
  const effectiveLinkedStudents = useMemo(() => {
    if (!profile) return [];
    if (profile.role === 'instructor') return linkedStudents;
    const studentIdSet = new Set(
      instructorLinks
        .filter((l) => l.instructor_id === profile.id)
        .map((l) => l.student_id)
    );
    return users.filter((u) => studentIdSet.has(u.id));
  }, [profile, linkedStudents, instructorLinks, users]);

  const studentsTotalPages = Math.max(
    1,
    Math.ceil(effectiveLinkedStudents.length / TABLE_PAGE_SIZE)
  );
  const safeStudentsPage = Math.min(studentsTablePage, studentsTotalPages);
  const pagedLinkedStudents = effectiveLinkedStudents.slice(
    (safeStudentsPage - 1) * TABLE_PAGE_SIZE,
    safeStudentsPage * TABLE_PAGE_SIZE
  );

  const coursesHubTotalPages = Math.max(
    1,
    Math.ceil(filteredPublishedCourses.length / TABLE_PAGE_SIZE)
  );
  const safeCoursesHubPage = Math.min(coursesHubPage, coursesHubTotalPages);
  const pagedHubCourses = filteredPublishedCourses.slice(
    (safeCoursesHubPage - 1) * TABLE_PAGE_SIZE,
    safeCoursesHubPage * TABLE_PAGE_SIZE
  );

  const libTotalPages = Math.max(1, Math.ceil(libraryCases.length / LIB_PAGE_SIZE));
  const safeLibPage = Math.min(libPage, libTotalPages);
  const pagedLibraryCases = libraryCases.slice(
    (safeLibPage - 1) * LIB_PAGE_SIZE,
    safeLibPage * LIB_PAGE_SIZE
  );

  if (loading) {
    return (
      <div className="kb-sync-overlay" role="status" aria-live="polite" aria-label="Loading workspace">
        <div className="kb-spinner" />
      </div>
    );
  }

  if (!profile) {
    const goToLogin = () => {
      router.push('/login?next=/dashboard');
    };
    const guestModules = [
      {
        icon: '📚',
        title: 'Case Study Library',
        desc: 'Interactive real-world investigations across sales, leadership, engineering, and languages.',
        tag: 'Shared Platform',
      },
      {
        icon: '🎓',
        title: 'Modular Courses',
        desc: 'Structured multi-module training tracks assigned by instructors with progress tracking.',
        tag: 'Shared Platform',
      },
      {
        icon: '📣',
        title: 'Outreach Pipeline',
        desc: 'Organize decision-maker leads, status pipelines, and notes in a private spreadsheet view.',
        tag: 'Personal Tool',
      },
      {
        icon: '🎬',
        title: 'Script Studio',
        desc: 'Teleprompter-ready presentation slides with live word reveal, overlays, and PDF export.',
        tag: 'Personal Tool',
      },
      {
        icon: '📰',
        title: 'PDF Creator',
        desc: 'Continuous A4 document studio with 1- or 2-column flow, LaTeX math, full-bleed covers, and HTML/PDF export.',
        tag: 'Personal Tool',
      },
      {
        icon: '📎',
        title: 'Merge PDF',
        desc: 'Upload multiple PDFs, arrange their exact sequence, and combine them into one downloadable PDF.',
        tag: 'Personal Tool',
      },
    ];

    return (
      <div className={`saas-page-root ${drawerOpen ? 'has-sidebar-open' : ''}`}>
        <header className="saas-topbar">
          <div className="saas-topbar-left">
            <div className="saas-topbar-brand-group">
              <button
                type="button"
                className="saas-hamburger-btn"
                aria-expanded={drawerOpen}
                aria-label="Toggle navigation menu"
                title={drawerOpen ? 'Collapse navigation menu' : 'Open navigation menu'}
                onClick={() => setDrawerOpen((v) => !v)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
              <Link href="/dashboard" className="wordmark-link" title="Case Archive Dashboard">
                <BrandWordmark title="CASE ARCHIVE" subtitle="SAAS DASHBOARD" />
              </Link>
            </div>
          </div>
          <div className="saas-topbar-right">
            <Link href="/login?mode=signup&next=/dashboard" className="btn btn-secondary btn-sm">
              Create Account
            </Link>
            <Link href="/login?next=/dashboard" className="btn btn-primary btn-sm">
              Sign In
            </Link>
          </div>
        </header>

        <div
          className={`saas-drawer-backdrop ${drawerOpen && !isDesktop ? 'is-open' : ''}`}
          onClick={() => setDrawerOpen(false)}
          aria-hidden={!(drawerOpen && !isDesktop)}
        />

        <aside
          className={`saas-sidebar ${drawerOpen ? 'is-open' : ''}`}
          aria-label="Dashboard navigation"
          aria-hidden={!drawerOpen}
        >
          <div className="saas-drawer-header">
            <button
              type="button"
              className="saas-hamburger-btn"
              aria-label="Collapse navigation menu"
              title="Collapse navigation menu"
              onClick={() => setDrawerOpen(false)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <Link href="/dashboard" className="wordmark-link" title="Case Archive Dashboard">
              <BrandWordmark title="CASE ARCHIVE" subtitle="SAAS DASHBOARD" />
            </Link>
          </div>

          <div className="saas-sidebar-nav">
            <span className="saas-sidebar-label">Dashboard Hub</span>
            <button type="button" className="saas-sidebar-item active">
              <span>🏠 Home</span>
            </button>
            <button
              type="button"
              className="saas-sidebar-item is-locked"
              onClick={goToLogin}
              title="Sign in to access Library"
            >
              <span>📚 Library</span>
              <span className="saas-sidebar-lock" aria-hidden="true">🔒</span>
            </button>
            <button
              type="button"
              className="saas-sidebar-item is-locked"
              onClick={goToLogin}
              title="Sign in to access Courses"
            >
              <span>🎓 Courses</span>
              <span className="saas-sidebar-lock" aria-hidden="true">🔒</span>
            </button>

            <div className="saas-sidebar-divider" />
            <span className="saas-sidebar-label">My Work Tools</span>
            <button
              type="button"
              className="saas-sidebar-item is-locked"
              onClick={goToLogin}
              title="Sign in to access Outreach"
            >
              <span>📣 Outreach</span>
              <span className="saas-sidebar-lock" aria-hidden="true">🔒</span>
            </button>
            <button
              type="button"
              className="saas-sidebar-item is-locked"
              onClick={goToLogin}
              title="Sign in to access Script Studio"
            >
              <span>🎬 Script Studio</span>
              <span className="saas-sidebar-lock" aria-hidden="true">🔒</span>
            </button>
            <button
              type="button"
              className="saas-sidebar-item is-locked"
              onClick={goToLogin}
              title="Sign in to access PDF Creator"
            >
              <span>📰 PDF Creator</span>
              <span className="saas-sidebar-lock" aria-hidden="true">🔒</span>
            </button>
            <button
              type="button"
              className="saas-sidebar-item is-locked"
              onClick={goToLogin}
              title="Sign in to access Merge PDF"
            >
              <span>📎 Merge PDF</span>
              <span className="saas-sidebar-lock" aria-hidden="true">🔒</span>
            </button>
            <div className="saas-sidebar-divider" />
            <button
              type="button"
              className="saas-sidebar-item is-locked"
              onClick={goToLogin}
              title="Sign in to view Instructor Opportunities"
            >
              <span>✨ Opportunities</span>
              <span className="saas-sidebar-lock" aria-hidden="true">🔒</span>
            </button>

            <div className="saas-sidebar-guest-hint">
              <span aria-hidden="true">ℹ️</span>
              <span>
                <Link href="/login?next=/dashboard" className="saas-inline-link">
                  Sign in
                </Link>{' '}
                to unlock tools and save your progress.
              </span>
            </div>
          </div>

          <div className="saas-sidebar-footer">
            <Link
              href="/login?next=/dashboard"
              className="btn btn-primary btn-sm saas-sidebar-signout"
            >
              Sign In
            </Link>
            <Link
              href="/login?mode=signup&next=/dashboard"
              className="btn btn-secondary btn-sm saas-sidebar-signout"
            >
              Create Account
            </Link>
          </div>
        </aside>

        <main className="home-shell saas-shell saas-guest-shell">
          <section className="saas-guest-stage">
            <span className="saas-guest-eyebrow">
              CASE ARCHIVE · GUIDED TRAINING &amp; WORK STUDIO
            </span>
            <h1 className="serif-title saas-guest-title">
              Your Case Studies, Courses &amp; Work Studio.
            </h1>
            <p className="saas-muted saas-guest-sub">
              Sign in to access guided Case Studies, structured Courses, and your private Outreach
              Pipeline, Script Studio, and PDF Creator workspace.
            </p>
            <div className="saas-guest-cta-row">
              <Link href="/login?next=/dashboard" className="btn btn-primary">
                Sign In to Workspace →
              </Link>
              <Link href="/login?mode=signup&next=/dashboard" className="btn btn-secondary">
                Create Free Account
              </Link>
            </div>

            <div className="saas-guest-banner-wrap">
              <PromoBannerCarousel role="user" onNavigate={() => goToLogin()} />
            </div>

            <div className="saas-guest-preview-grid">
              {guestModules.map((mod) => (
                <button
                  key={mod.title}
                  type="button"
                  className="saas-hub-card saas-guest-card"
                  onClick={goToLogin}
                >
                  <div className="saas-hub-card-head">
                    <span className="saas-hub-icon" aria-hidden="true">{mod.icon}</span>
                    <span className="saas-hub-count">🔒 Sign In</span>
                  </div>
                  <div>
                    <h2 className="serif-title saas-hub-title">{mod.title}</h2>
                    <p className="saas-muted saas-hub-desc">{mod.desc}</p>
                  </div>
                  <span className="saas-hub-cta">{mod.tag} →</span>
                </button>
              ))}
            </div>
          </section>

          <footer className="home-footer saas-footer">
            <span>CASE ARCHIVE · SAAS DASHBOARD</span>
            <span>SIGN IN TO ACCESS GUIDED TRAINING &amp; WORK TOOLS</span>
          </footer>
        </main>
      </div>
    );
  }

  const isRealAdmin = profile.role === 'admin';
  const effectiveRole: UserRole = isRealAdmin ? viewAsRole : profile.role;
  const isAdmin = effectiveRole === 'admin';
  const isInstructor = effectiveRole === 'instructor';
  const isLearner = effectiveRole === 'user';
  const canCreateContent = isAdmin || isInstructor;
  const eligibleAssignRecipients = isAdmin ? users : effectiveLinkedStudents;
  const publishedCount = cases.filter((c) => c.status === 'published').length;
  const publishedCoursesCount = courses.filter((c) => c.status === 'published').length;

  // Instructor's own studios start empty and show only content created by that Instructor
  const studioCases = isAdmin
    ? filteredCases
    : isRealAdmin
      ? []
      : filteredCases.filter((c) => c.created_by === profile.id);
  const studioCourses = isAdmin
    ? courses
    : isRealAdmin
      ? []
      : courses.filter((cr) => cr.created_by === profile.id);
  const studioTableTotalPages = Math.max(1, Math.ceil(studioCases.length / TABLE_PAGE_SIZE));
  const safeStudioTablePage = Math.min(tablePage, studioTableTotalPages);
  const pagedStudioCases = studioCases.slice(
    (safeStudioTablePage - 1) * TABLE_PAGE_SIZE,
    safeStudioTablePage * TABLE_PAGE_SIZE
  );

  const handleCycleAdminRole = () => {
    if (!isRealAdmin) return;
    const nextRole: UserRole =
      viewAsRole === 'admin' ? 'instructor' : viewAsRole === 'instructor' ? 'user' : 'admin';
    setViewAsRole(nextRole);
    const adminOnlyTabs: DashboardTab[] = ['users'];
    const creatorTabs: DashboardTab[] = ['cases', 'course-studio', 'create-case'];
    if (nextRole !== 'admin' && adminOnlyTabs.includes(activeTab)) {
      setActiveTab('home');
      syncUrlTab('home');
    } else if (nextRole === 'instructor' && activeTab === 'opportunities') {
      setActiveTab('home');
      syncUrlTab('home');
    } else if (nextRole === 'user' && (creatorTabs.includes(activeTab) || activeTab === 'students')) {
      setActiveTab('home');
      syncUrlTab('home');
    }
  };

  const selectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    syncUrlTab(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    if (!isDesktop) setDrawerOpen(false);
  };

  const openCourseViewer = (
    course: CourseRow,
    returnTab: 'courses' | 'course-studio' | 'assignments'
  ) => {
    if (getCourseProgress(course.id) === 'pending') {
      void handleUpdateCourseProgress(course.id, 'in_progress');
    }
    setViewingCourse(course);
    setCourseViewerReturnTab(returnTab);
    setActiveTab('course-view');
    syncUrlTab('course-view', { courseId: course.id, fromTab: returnTab });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    if (!isDesktop) setDrawerOpen(false);
  };

  return (
    <div className={`saas-page-root ${drawerOpen ? 'has-sidebar-open' : ''}`}>
      {(refreshing || busyId !== null) && (
        <div className="kb-sync-overlay" role="status" aria-live="polite" aria-label="Loading">
          <div className="kb-spinner" />
        </div>
      )}
      {/* Full-Width Top Header with Far-Left Drawer Trigger */}
      <header className="saas-topbar">
        <div className="saas-topbar-left">
          <div className="saas-topbar-brand-group">
            <button
              type="button"
              className="saas-hamburger-btn"
              aria-expanded={drawerOpen}
              aria-label="Toggle navigation menu"
              title={drawerOpen ? 'Collapse navigation menu' : 'Open navigation menu'}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <Link
              href="/dashboard"
              className="wordmark-link"
              title="Return to Dashboard Home"
              onClick={(e) => {
                e.preventDefault();
                selectTab('home');
              }}
            >
              <BrandWordmark title="CASE ARCHIVE" subtitle="SAAS DASHBOARD" />
            </Link>
          </div>
        </div>
        <div className="saas-topbar-right">
          {isRealAdmin ? (
            <button
              type="button"
              className={`saas-role-pill saas-role-${effectiveRole} saas-role-toggle`}
              onClick={handleCycleAdminRole}
              title="Click to switch view mode (Admin → Instructor → User)"
              aria-label={`Viewing as ${effectiveRole}. Click to switch role view.`}
            >
              {effectiveRole === 'admin'
                ? '👑 Admin'
                : effectiveRole === 'instructor'
                  ? '🎓 Instructor · Preview'
                  : '👤 User · Preview'}
              <span aria-hidden="true" style={{ opacity: 0.75, fontSize: '10px' }}>
                ⇄
              </span>
            </button>
          ) : (
            <span className={`saas-role-pill saas-role-${profile.role}`}>
              {profile.role === 'instructor' ? '🎓 Instructor' : '👤 User'}
            </span>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleSignOut}
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Collapsible Slide-Out Left Drawer (Docked Persistent on Desktop) */}
      <div
        className={`saas-drawer-backdrop ${drawerOpen && !isDesktop ? 'is-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!(drawerOpen && !isDesktop)}
      />
      <aside
        className={`saas-sidebar ${drawerOpen ? 'is-open' : ''}`}
        aria-label="Dashboard navigation"
        aria-hidden={!drawerOpen}
      >
        <div className="saas-drawer-header">
          <button
            type="button"
            className="saas-hamburger-btn"
            aria-label="Collapse navigation menu"
            title="Collapse navigation menu"
            onClick={() => setDrawerOpen(false)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <Link
            href="/dashboard"
            className="wordmark-link"
            onClick={(e) => {
              e.preventDefault();
              selectTab('home');
            }}
          >
            <BrandWordmark title="CASE ARCHIVE" subtitle="SAAS DASHBOARD" />
          </Link>
        </div>

        <div className="saas-sidebar-nav">
          <span className="saas-sidebar-label">Dashboard Hub</span>
          <button
            type="button"
            className={`saas-sidebar-item ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => selectTab('home')}
          >
            <span>🏠 Home</span>
          </button>

          <button
            type="button"
            className={`saas-sidebar-item ${activeTab === 'library' ? 'active' : ''}`}
            onClick={() => selectTab('library')}
          >
            <span>📚 Library</span>
            <span className="saas-sidebar-count">{publishedCount}</span>
          </button>

          <button
            type="button"
            className={`saas-sidebar-item ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => selectTab('courses')}
          >
            <span>🎓 Courses</span>
            <span className="saas-sidebar-count">{publishedCoursesCount}</span>
          </button>

          {isAdmin && (
            <>
              <div className="saas-sidebar-divider" />
              <span className="saas-sidebar-label">Administration</span>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'cases' ? 'active' : ''}`}
                onClick={() => selectTab('cases')}
              >
                <span>🔎 Case Studies</span>
                <span className="saas-sidebar-count">{cases.length}</span>
              </button>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'course-studio' ? 'active' : ''}`}
                onClick={() => selectTab('course-studio')}
              >
                <span>🎓 Course Studio</span>
                <span className="saas-sidebar-count">{courses.length}</span>
              </button>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'users' ? 'active' : ''}`}
                onClick={() => selectTab('users')}
              >
                <span>👥 Users &amp; Instructors</span>
                <span className="saas-sidebar-count">{users.length}</span>
              </button>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'assignments' ? 'active' : ''}`}
                onClick={() => selectTab('assignments')}
              >
                <span>📌 Assignments</span>
                <span className="saas-sidebar-count">
                  {assignments.length + courseAssignments.length}
                </span>
              </button>
            </>
          )}

          {isInstructor && (
            <>
              <div className="saas-sidebar-divider" />
              <span className="saas-sidebar-label">Administration</span>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'cases' ? 'active' : ''}`}
                onClick={() => selectTab('cases')}
              >
                <span>🔎 Case Studio</span>
                <span className="saas-sidebar-count">{studioCases.length}</span>
              </button>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'course-studio' ? 'active' : ''}`}
                onClick={() => selectTab('course-studio')}
              >
                <span>🧩 Course Studio</span>
                <span className="saas-sidebar-count">{studioCourses.length}</span>
              </button>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'students' ? 'active' : ''}`}
                onClick={() => selectTab('students')}
              >
                <span>👥 My Users</span>
                <span className="saas-sidebar-count">{effectiveLinkedStudents.length}</span>
              </button>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'assignments' ? 'active' : ''}`}
                onClick={() => selectTab('assignments')}
              >
                <span>📌 Assignments</span>
                <span className="saas-sidebar-count">
                  {assignments.length + courseAssignments.length}
                </span>
              </button>
            </>
          )}

          {isLearner && (
            <>
              <div className="saas-sidebar-divider" />
              <span className="saas-sidebar-label">Learning</span>
              <button
                type="button"
                className={`saas-sidebar-item ${activeTab === 'assignments' ? 'active' : ''}`}
                onClick={() => selectTab('assignments')}
              >
                <span>📋 My Assignments</span>
                <span className="saas-sidebar-count">
                  {myDirectAssignments.length + myDirectCourseAssignments.length}
                </span>
              </button>
            </>
          )}

          <div className="saas-sidebar-divider" />
          <span className="saas-sidebar-label">My Work Tools</span>
          <button
            type="button"
            className={`saas-sidebar-item ${activeTab === 'outreach' ? 'active' : ''}`}
            onClick={() => selectTab('outreach')}
          >
            <span>📣 Outreach</span>
            <span className="saas-sidebar-count">{outreachLeads.length}</span>
          </button>
          <button
            type="button"
            className={`saas-sidebar-item ${activeTab === 'scripts' ? 'active' : ''}`}
            onClick={() => selectTab('scripts')}
          >
            <span>🎬 Script Studio</span>
            <span className="saas-sidebar-count">{scripts.length}</span>
          </button>
          <button
            type="button"
            className={`saas-sidebar-item ${activeTab === 'magazines' ? 'active' : ''}`}
            onClick={() => selectTab('magazines')}
          >
            <span>📰 PDF Creator</span>
            <span className="saas-sidebar-count">{magazines.length}</span>
          </button>
          <button
            type="button"
            className={`saas-sidebar-item ${activeTab === 'merge-pdf' ? 'active' : ''}`}
            onClick={() => selectTab('merge-pdf')}
          >
            <span>📎 Merge PDF</span>
          </button>
          {!isInstructor && (
            <button
              type="button"
              className={`saas-sidebar-item ${activeTab === 'opportunities' ? 'active' : ''}`}
              onClick={() => selectTab('opportunities')}
            >
              <span>✨ Opportunities</span>
            </button>
          )}
        </div>

        {/* Sticky Sidebar Account Footer */}
        <div className="saas-sidebar-footer">
          <div className="saas-sidebar-user">
            <div className="saas-user-avatar" aria-hidden="true">
              {(profile.full_name || profile.email).slice(0, 2).toUpperCase()}
            </div>
            <div className="saas-sidebar-user-meta">
              <strong className="saas-sidebar-user-name">
                {profile.full_name || profile.email.split('@')[0]}
              </strong>
              <span className="saas-sidebar-user-email">{profile.email}</span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm saas-sidebar-signout"
            onClick={handleSignOut}
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main className="home-shell saas-shell">
        {!emailConfirmed && !confirmBannerDismissed && (
          <div
            className="saas-alert saas-alert-warn"
            role="status"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
              marginTop: '0',
              marginBottom: '12px',
            }}
          >
            <span>
              <strong>✉️ Please confirm your email if you haven&apos;t yet.</strong> Check{' '}
              <code>{profile.email}</code> for your verification link.
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={resendingEmail}
                onClick={handleResendConfirmation}
              >
                {resendingEmail ? 'Sending…' : 'Resend Email'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Dismiss email confirmation reminder"
                onClick={() => setConfirmBannerDismissed(true)}
              >
                ✕
              </button>
            </div>
          </div>
        )}

      <div className="saas-layout">
        {/* Main Content Panel */}
        <section className="saas-main-panel">
          {banner && (
            <div
              role="status"
              aria-live="polite"
              className={`saas-alert saas-floating-toast ${banner.type === 'ok' ? 'saas-alert-ok' : 'saas-alert-error'}`}
            >
              <span>{banner.text}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setBanner(null)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '14px',
                  lineHeight: 1,
                  padding: '2px 4px',
                  opacity: 0.75,
                }}
              >
                ✕
              </button>
            </div>
          )}

          {/* ===================== CENTRAL HUB: HOME ===================== */}
          {activeTab === 'home' && (
            <div className="saas-home-stack">
              {/* Executive Welcome Hero */}
              <article className="paper-card saas-home-hero">
                <div className="saas-home-hero-inner">
                  <div>
                    <span className="saas-home-eyebrow">
                      {isAdmin
                        ? '👑 Admin Central Hub · Guided Training Operations'
                        : isInstructor
                          ? '🎓 Instructor Hub · Coaching & Student Enablement'
                          : '👤 Learner Hub · Guided Case Studies & Personal Tools'}
                    </span>
                    <h1 className="serif-title saas-home-title">
                      Welcome back, {profile.full_name || profile.email.split('@')[0]}.
                    </h1>
                    <p className="saas-muted saas-home-sub">
                      {isAdmin
                        ? 'Manage shared Case Studies, Courses, and Assignments across your organization—or jump straight into your private Outreach, Script Studio, and PDF Creator.'
                        : isInstructor
                          ? 'Coach your linked students with shared Case Studies and Courses, and build your own private outreach pipelines, scripts, and PDF documents.'
                          : 'Study assigned Case Studies and Courses, and organize your career with your private Outreach, Script Studio, and PDF Creator tools.'}
                    </p>
                  </div>
                </div>
              </article>

              {/* Elevated KPI Strip */}
              <section className="saas-kpi-grid" aria-label="Workspace metrics">
                <div className="saas-kpi-card">
                  <div className="saas-kpi-top">
                    <span className="micro-label">PUBLISHED CASES</span>
                    <span className="saas-kpi-icon" aria-hidden="true">📚</span>
                  </div>
                  <div className="saas-kpi-val">{publishedCount}</div>
                  <span className="saas-kpi-sub">Shared Case Library</span>
                </div>

                <div className="saas-kpi-card">
                  <div className="saas-kpi-top">
                    <span className="micro-label">ACTIVE COURSES</span>
                    <span className="saas-kpi-icon" aria-hidden="true">🎓</span>
                  </div>
                  <div className="saas-kpi-val">{publishedCoursesCount}</div>
                  <span className="saas-kpi-sub">Modular Training Tracks</span>
                </div>

                {isAdmin ? (
                  <>
                    <div className="saas-kpi-card">
                      <div className="saas-kpi-top">
                        <span className="micro-label">PLATFORM USERS</span>
                        <span className="saas-kpi-icon" aria-hidden="true">👥</span>
                      </div>
                      <div className="saas-kpi-val">{users.length}</div>
                      <span className="saas-kpi-sub">
                        {users.filter((u) => u.role === 'instructor').length} Instructors
                      </span>
                    </div>
                    <div className="saas-kpi-card">
                      <div className="saas-kpi-top">
                        <span className="micro-label">ASSIGNMENTS</span>
                        <span className="saas-kpi-icon" aria-hidden="true">📌</span>
                      </div>
                      <div className="saas-kpi-val">
                        {assignments.length + courseAssignments.length}
                      </div>
                      <span className="saas-kpi-sub">Cases &amp; Courses</span>
                    </div>
                  </>
                ) : isInstructor ? (
                  <>
                    <div className="saas-kpi-card">
                      <div className="saas-kpi-top">
                        <span className="micro-label">MY ACTIVITIES</span>
                        <span className="saas-kpi-icon" aria-hidden="true">📋</span>
                      </div>
                      <div className="saas-kpi-val">
                        {myDirectAssignments.length + myDirectCourseAssignments.length}
                      </div>
                      <span className="saas-kpi-sub">Assigned by Admin</span>
                    </div>
                    <div className="saas-kpi-card">
                      <div className="saas-kpi-top">
                        <span className="micro-label">LINKED STUDENTS</span>
                        <span className="saas-kpi-icon" aria-hidden="true">🎓</span>
                      </div>
                      <div className="saas-kpi-val">{effectiveLinkedStudents.length}</div>
                      <span className="saas-kpi-sub">Active Roster</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="saas-kpi-card">
                      <div className="saas-kpi-top">
                        <span className="micro-label">MY ASSIGNMENTS</span>
                        <span className="saas-kpi-icon" aria-hidden="true">📋</span>
                      </div>
                      <div className="saas-kpi-val">
                        {myDirectAssignments.length + myDirectCourseAssignments.length}
                      </div>
                      <span className="saas-kpi-sub">Assigned to You</span>
                    </div>
                    <div className="saas-kpi-card">
                      <div className="saas-kpi-top">
                        <span className="micro-label">MY WORK ITEMS</span>
                        <span className="saas-kpi-icon" aria-hidden="true">🧰</span>
                      </div>
                      <div className="saas-kpi-val">
                        {outreachLeads.length + scripts.length + magazines.length}
                      </div>
                      <span className="saas-kpi-sub">Private Workspace</span>
                    </div>
                  </>
                )}
              </section>

              {/* Auto-Sliding Promotional Feature Banner */}
              <PromoBannerCarousel
                role={effectiveRole}
                onNavigate={(tab) => selectTab(tab)}
              />
            </div>
          )}

      {/* ===================== ADMIN & INSTRUCTOR TAB: CASE STUDIES TABLE ===================== */}
      {canCreateContent && activeTab === 'cases' && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">
                {isAdmin ? 'ADMIN CASE STUDY MANAGER' : 'INSTRUCTOR CASE STUDIO'}
              </span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                {isAdmin
                  ? 'Create, Inspect, Publish, Assign & Delete Case Studies'
                  : 'Create & Manage Your Custom Case Studies (Published to Library)'}
              </strong>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setCreatorReturnTab('cases');
                selectTab('create-case');
              }}
            >
              + Create Case Study (JSON)
            </button>
          </div>
          <div className="card-body">
            <div className="saas-toolbar">
              <input
                type="search"
                className="saas-input"
                style={{ maxWidth: '340px' }}
                placeholder="Search title, category, difficulty…"
                value={caseSearch}
                onChange={(e) => {
                  setCaseSearch(e.target.value);
                  setTablePage(1);
                }}
              />
              <select
                className="saas-select"
                style={{ width: 'auto' }}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setTablePage(1);
                }}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="saas-table-wrap">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Case Study</th>
                    <th>Category</th>
                    <th>Records</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedStudioCases.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>
                          {c.emoji} {c.title}
                        </strong>
                        <div className="saas-muted" style={{ fontSize: '12px' }}>
                          {c.level} · {c.estimated_time || c.stats}
                        </div>
                      </td>
                      <td>{c.category}</td>
                      <td>{c.record_count}</td>
                      <td>
                        <span className={`saas-status-pill saas-status-${c.status}`}>
                          {c.status}
                        </span>
                      </td>
                      <td>
                        <div className="saas-row-actions">
                          <Link
                            href={`/case-studio?caseId=${encodeURIComponent(c.id)}&from=dashboard&returnTo=${encodeURIComponent('/dashboard?tab=cases')}`}
                            className="saas-icon-btn"
                            data-tooltip="Inspect Case Study"
                            aria-label="Inspect Case Study"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </Link>
                          <button
                            type="button"
                            className="saas-icon-btn"
                            data-tooltip={c.status === 'published' ? 'Unpublish (Move to Draft)' : 'Publish to Library'}
                            aria-label={c.status === 'published' ? 'Unpublish Case Study' : 'Publish Case Study'}
                            disabled={busyId === c.id}
                            onClick={() => handleTogglePublish(c)}
                          >
                            {c.status === 'published' ? (
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                                <line x1="2" y1="2" x2="22" y2="22" />
                              </svg>
                            ) : (
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 19V5" />
                                <polyline points="5 12 12 5 19 12" />
                              </svg>
                            )}
                          </button>
                          <button
                            type="button"
                            className="saas-icon-btn saas-icon-btn-primary"
                            data-tooltip="Assign to Instructor / User"
                            aria-label="Assign Case Study"
                            disabled={c.status !== 'published'}
                            onClick={() => setAssignTarget(c)}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                              <line x1="19" y1="8" x2="19" y2="14" />
                              <line x1="22" y1="11" x2="16" y2="11" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="saas-icon-btn saas-icon-btn-danger"
                            data-tooltip="Delete Case Study"
                            aria-label="Delete Case Study"
                            disabled={busyId === c.id}
                            onClick={() => handleDeleteCase(c)}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6" />
                              <path d="M14 11v6" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {pagedStudioCases.length === 0 && (
                    <tr>
                      <td colSpan={5} className="saas-muted" style={{ textAlign: 'center', padding: '28px' }}>
                        {isInstructor
                          ? 'Your Case Studio is empty. Click "+ Create Case Study (JSON)" above to create your first Case Study and publish it to the Library.'
                          : 'No Case Studies match your filter.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {studioTableTotalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                <span className="micro-label">
                  PAGE {safeStudioTablePage} OF {studioTableTotalPages} ({studioCases.length} CASES)
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeStudioTablePage <= 1}
                    onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeStudioTablePage >= studioTableTotalPages}
                    onClick={() => setTablePage((p) => Math.min(studioTableTotalPages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      )}

      {/* ===================== DASHBOARD LIBRARY TAB (ALL ROLES — CASE STUDIES ONLY) ===================== */}
      {activeTab === 'library' && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">SUPABASE CASE STUDY LIBRARY</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Browse &amp; Inspect Available Case Studies ({libraryCases.length})
              </strong>
            </div>
            {canCreateContent && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setCreatorReturnTab('library');
                  selectTab('create-case');
                }}
              >
                + Add Case Study
              </button>
            )}
          </div>
          <div className="card-body">
            <div className="saas-toolbar">
              <input
                type="search"
                className="saas-input"
                placeholder="Search case studies…"
                value={caseSearch}
                onChange={(e) => {
                  setCaseSearch(e.target.value);
                  setLibPage(1);
                }}
              />
              <div className="saas-toolbar-filters">
                <button
                  type="button"
                  className={`saas-fav-filter-btn ${favoritesOnly ? 'is-active' : ''}`}
                  aria-pressed={favoritesOnly}
                  title={
                    favoritesOnly
                      ? 'Showing favorited Case Studies — click to show all'
                      : 'Filter to show only your favorited Case Studies'
                  }
                  onClick={() => {
                    setFavoritesOnly((prev) => !prev);
                    setLibPage(1);
                  }}
                >
                  <span>{favoritesOnly ? '★' : '☆'}</span>
                  <span>Favorites ({favoriteCaseIds.size})</span>
                </button>
                <select
                  className="saas-select"
                  style={{ width: 'auto' }}
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setLibPage(1);
                  }}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="saas-card-grid">
              {pagedLibraryCases.map((c) => {
                const canAssign = isAdmin || isInstructor;
                const isFav = favoriteCaseIds.has(c.id);
                return (
                  <div key={c.id} className="saas-case-card">
                    <div>
                      <div className="saas-case-card-top">
                        <span className="micro-label">
                          {c.emoji} {c.category}
                        </span>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <span className="saas-chip">{c.record_count} Records</span>
                          <button
                            type="button"
                            className={`saas-fav-btn ${isFav ? 'is-favorited' : ''}`}
                            aria-pressed={isFav}
                            aria-label={
                              isFav ? `Remove ${c.title} from favorites` : `Favorite ${c.title}`
                            }
                            title={isFav ? 'Favorited — click to remove' : 'Add to favorites'}
                            onClick={() => handleToggleFavorite(c.id)}
                          >
                            {isFav ? '★' : '☆'}
                          </button>
                        </div>
                      </div>
                      <h3 className="serif-title saas-case-title">{c.title}</h3>
                      <p className="saas-muted" style={{ margin: 0, fontSize: '12.5px' }}>
                        {c.subtitle}
                      </p>
                      <div className="saas-chip-row">
                        <span className="saas-chip">{c.level}</span>
                        {c.estimated_time && <span className="saas-chip">{c.estimated_time}</span>}
                      </div>
                    </div>
                    <div className="saas-row-actions">
                      <Link
                        href={`/case-studio?caseId=${encodeURIComponent(c.id)}&from=dashboard&returnTo=${encodeURIComponent('/dashboard?tab=library')}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Open Case →
                      </Link>
                      {canAssign && (
                        <button
                          type="button"
                          className="saas-icon-btn saas-icon-btn-primary"
                          data-tooltip={
                            isAdmin ? 'Assign to Instructor / User' : 'Assign to Linked Students'
                          }
                          aria-label={
                            isAdmin ? 'Assign Case Study' : 'Assign Case Study to Linked Students'
                          }
                          onClick={() => setAssignTarget(c)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <line x1="19" y1="8" x2="19" y2="14" />
                            <line x1="22" y1="11" x2="16" y2="11" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {pagedLibraryCases.length === 0 && (
              <p className="saas-muted" style={{ textAlign: 'center', padding: '28px' }}>
                No published Case Studies match this filter yet.
              </p>
            )}

            {libTotalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                <span className="micro-label">
                  PAGE {safeLibPage} OF {libTotalPages}
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeLibPage <= 1}
                    onClick={() => setLibPage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeLibPage >= libTotalPages}
                    onClick={() => setLibPage((p) => Math.min(libTotalPages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      )}

      {/* ===================== DASHBOARD HUB TAB: COURSES (ALL ROLES) ===================== */}
      {activeTab === 'courses' && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">DASHBOARD HUB · STRUCTURED COURSES</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Courses &amp; Progress Tracker ({filteredPublishedCourses.length})
              </strong>
            </div>
            {isAdmin && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => selectTab('course-studio')}
              >
                + Manage in Course Studio
              </button>
            )}
          </div>
          <div className="card-body">
            <div className="saas-toolbar">
              <input
                type="search"
                className="saas-input"
                placeholder="Search courses by title, category, level…"
                value={courseSearch}
                onChange={(e) => {
                  setCourseSearch(e.target.value);
                  setCoursesHubPage(1);
                }}
              />
              <div className="saas-toolbar-filters">
                <select
                  className="saas-select"
                  style={{ width: 'auto' }}
                  value={courseCategoryFilter}
                  onChange={(e) => {
                    setCourseCategoryFilter(e.target.value);
                    setCoursesHubPage(1);
                  }}
                >
                  {courseCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  className="saas-select"
                  style={{ width: 'auto' }}
                  aria-label="Filter courses by progress status"
                  value={courseStatusFilter}
                  onChange={(e) => {
                    setCourseStatusFilter(e.target.value as 'all' | CourseProgressStatus);
                    setCoursesHubPage(1);
                  }}
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="saas-table-wrap">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Category</th>
                    <th>Modules</th>
                    <th>Progress</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedHubCourses.map((course) => {
                    const status = getCourseProgress(course.id);
                    const nextStatus: CourseProgressStatus =
                      status === 'pending'
                        ? 'in_progress'
                        : status === 'in_progress'
                          ? 'completed'
                          : 'pending';
                    const nextStatusLabel =
                      nextStatus === 'in_progress'
                        ? 'Mark In Progress'
                        : nextStatus === 'completed'
                          ? 'Mark Completed'
                          : 'Reset to Pending';
                    const canAssignCourse =
                      isAdmin || (isInstructor && instructorAssignableCourseIds.has(course.id));
                    return (
                      <tr key={course.id}>
                        <td>
                          <strong>
                            {course.emoji} {course.title}
                          </strong>
                          <div className="saas-muted" style={{ fontSize: '12px' }}>
                            {course.level} · {course.length_tier} · {course.activity_count} Case Stud
                            {course.activity_count === 1 ? 'y' : 'ies'}
                            {course.estimated_time ? ` · ${course.estimated_time}` : ''}
                          </div>
                        </td>
                        <td>{course.category}</td>
                        <td>
                          {course.module_count} {course.module_count === 1 ? 'Module' : 'Modules'}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`saas-status-pill saas-progress-${status} saas-progress-btn`}
                            title={`Click to ${nextStatusLabel.toLowerCase()}`}
                            onClick={() => handleUpdateCourseProgress(course.id, nextStatus)}
                          >
                            {status === 'completed'
                              ? '✓ Completed'
                              : status === 'in_progress'
                                ? '● In Progress'
                                : '○ Pending'}
                          </button>
                        </td>
                        <td>
                          <div className="saas-row-actions">
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => openCourseViewer(course, 'courses')}
                            >
                              Open →
                            </button>
                            {canAssignCourse && (
                              <button
                                type="button"
                                className="saas-icon-btn saas-icon-btn-primary"
                                data-tooltip="Assign Course"
                                aria-label="Assign Course"
                                onClick={() => setAssignCourseTarget(course)}
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                  <circle cx="9" cy="7" r="4" />
                                  <line x1="19" y1="8" x2="19" y2="14" />
                                  <line x1="22" y1="11" x2="16" y2="11" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {pagedHubCourses.length === 0 && (
                    <tr>
                      <td colSpan={5} className="saas-muted" style={{ textAlign: 'center', padding: '26px' }}>
                        No published Courses match this filter yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {coursesHubTotalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                <span className="micro-label">
                  PAGE {safeCoursesHubPage} OF {coursesHubTotalPages} ({filteredPublishedCourses.length} COURSES · {TABLE_PAGE_SIZE} PER PAGE)
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeCoursesHubPage <= 1}
                    onClick={() => setCoursesHubPage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeCoursesHubPage >= coursesHubTotalPages}
                    onClick={() => setCoursesHubPage((p) => Math.min(coursesHubTotalPages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      )}

      {/* ===================== ADMIN & INSTRUCTOR TAB: COURSE STUDIO ===================== */}
      {canCreateContent && activeTab === 'course-studio' && (
        <CourseStudioPanel
          courses={studioCourses}
          cases={cases}
          onRefresh={loadAll}
          onBanner={setBanner}
          onAssignCourse={(course) => setAssignCourseTarget(course)}
          onInspectCourse={(course) => openCourseViewer(course, 'course-studio')}
        />
      )}

      {/* ===================== DEDICATED VIEW: COURSE VIEWER ===================== */}
      {activeTab === 'course-view' && viewingCourse && (
        <CourseViewerPanel
          course={viewingCourse}
          cases={cases}
          backLabel={
            courseViewerReturnTab === 'course-studio'
              ? '← Back to Course Studio'
              : courseViewerReturnTab === 'assignments'
                ? '← Back to My Activities'
                : '← Back to Courses'
          }
          onBack={() => selectTab(courseViewerReturnTab)}
          canAssign={
            isAdmin || (isInstructor && instructorAssignableCourseIds.has(viewingCourse.id))
          }
          onAssign={(course) => setAssignCourseTarget(course)}
          progressStatus={getCourseProgress(viewingCourse.id)}
          onChangeProgress={handleUpdateCourseProgress}
          fromDashboard={true}
        />
      )}

      {/* ===================== PERSONAL WORK TOOL: OUTREACH ===================== */}
      {activeTab === 'outreach' && (
        <AdminOutreachPanel
          leads={outreachLeads}
          canImportJson={true}
          canDownloadPrompt={true}
          canAddRow={true}
          isPremiumLocked={false}
          onRefresh={loadAll}
          onBanner={setBanner}
        />
      )}

      {/* ===================== PERSONAL WORK TOOL: SCRIPT STUDIO ===================== */}
      {activeTab === 'scripts' && (
        <ScriptStudioPanel
          scripts={scripts}
          cases={cases}
          currentUserId={profile.id}
          isAdmin={isAdmin}
          isPremiumLocked={false}
          onRefresh={loadAll}
          onBanner={setBanner}
        />
      )}

      {/* ===================== PERSONAL WORK TOOL: MAGAZINE PDF CREATOR ===================== */}
      {activeTab === 'magazines' && (
        <MagazineStudioPanel
          magazines={magazines}
          onRefresh={loadAll}
          onBanner={setBanner}
        />
      )}

      {/* ===================== PERSONAL WORK TOOL: MERGE PDF ===================== */}
      {activeTab === 'merge-pdf' && <PdfMergerPanel onBanner={setBanner} />}

      {/* ===================== OPPORTUNITIES (INSTRUCTOR UPGRADE) ===================== */}
      {activeTab === 'opportunities' && !isInstructor && (
        <OpportunitiesPanel
          userEmail={profile.email}
          userRole={effectiveRole}
          onBanner={setBanner}
        />
      )}

      {/* ===================== ADMIN TAB: USERS & INSTRUCTORS ===================== */}
      {isAdmin && activeTab === 'users' && (
        <AdminUsersPanel
          currentUserId={profile.id}
          users={users}
          instructorLinks={instructorLinks}
          hasAdminSecretKey={hasAdminSecretKey}
          onRefresh={loadAll}
        />
      )}

      {/* ===================== ASSIGNMENTS TAB (ADMIN & INSTRUCTOR TABLE / LEARNER CARDS) ===================== */}
      {activeTab === 'assignments' && canCreateContent && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">
                {myAssignmentsTab === 'courses' ? 'ASSIGNED COURSES' : 'ALL ACTIVE ASSIGNMENTS'}
              </span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                {myAssignmentsTab === 'courses'
                  ? `Assigned Modular Courses (${courseAssignments.length})`
                  : `Assigned Case Studies (${assignments.length})`}
              </strong>
            </div>
            <div className="saas-auth-tabs" role="tablist" aria-label="Switch assignments table">
              <button
                type="button"
                role="tab"
                aria-selected={myAssignmentsTab === 'cases'}
                className={`saas-tab-btn ${myAssignmentsTab === 'cases' ? 'active' : ''}`}
                onClick={() => {
                  setMyAssignmentsTab('cases');
                  setAssignTablePage(1);
                }}
              >
                🔎 Case Studies ({assignments.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={myAssignmentsTab === 'courses'}
                className={`saas-tab-btn ${myAssignmentsTab === 'courses' ? 'active' : ''}`}
                onClick={() => {
                  setMyAssignmentsTab('courses');
                  setCourseAssignTablePage(1);
                }}
              >
                🎓 Modular Courses ({courseAssignments.length})
              </button>
            </div>
          </div>

          <div className="card-body">
            {myAssignmentsTab === 'courses' ? (
              <>
                <div className="saas-table-wrap">
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Recipient</th>
                        <th>Progress</th>
                        <th>Assigned By</th>
                        <th>Due Date</th>
                        <th>Notes</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedCourseAssignments.map((a) => {
                        const stStatus = getCourseProgress(a.course_id, a.assignee_id);
                        return (
                          <tr key={a.id}>
                            <td>
                              <strong>
                                {a.course?.emoji || '🎓'} {a.course?.title || a.course_id}
                              </strong>
                              {a.course && (
                                <div className="saas-muted" style={{ fontSize: '12px' }}>
                                  {a.course.module_count} Modules · {a.course.activity_count} Case Studies
                                </div>
                              )}
                            </td>
                            <td>
                              {a.assignee?.full_name || a.assignee?.email || a.assignee_id}{' '}
                              {a.assignee?.role && (
                                <span className={`saas-role-pill saas-role-${a.assignee.role}`}>
                                  {a.assignee.role}
                                </span>
                              )}
                            </td>
                            <td>
                              <span className={`saas-status-pill saas-progress-${stStatus}`}>
                                {stStatus === 'completed'
                                  ? '✓ Completed'
                                  : stStatus === 'in_progress'
                                    ? '● In Progress'
                                    : '○ Pending'}
                              </span>
                            </td>
                            <td className="saas-muted">
                              {a.assigner?.full_name || a.assigner?.email || '—'}
                            </td>
                            <td className="saas-muted">{a.due_date || '—'}</td>
                            <td className="saas-muted">{a.notes || '—'}</td>
                            <td>
                              <button
                                type="button"
                                className="saas-icon-btn saas-icon-btn-danger"
                                title="Remove Course Assignment"
                                aria-label="Remove Course Assignment"
                                disabled={busyId === a.id}
                                onClick={() => handleRemoveCourseAssignment(a.id)}
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                  <path d="M10 11v6" />
                                  <path d="M14 11v6" />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {pagedCourseAssignments.length === 0 && (
                        <tr>
                          <td colSpan={7} className="saas-muted" style={{ textAlign: 'center', padding: '22px' }}>
                            No Course assignments yet. Open <strong>Course Studio</strong> or the Courses tab to assign a Course.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {courseAssignTotalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                    <span className="micro-label">
                      PAGE {safeCourseAssignPage} OF {courseAssignTotalPages} ({courseAssignments.length} COURSE ASSIGNMENTS · {TABLE_PAGE_SIZE} PER PAGE)
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeCourseAssignPage <= 1}
                        onClick={() => setCourseAssignTablePage((p) => Math.max(1, p - 1))}
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeCourseAssignPage >= courseAssignTotalPages}
                        onClick={() => setCourseAssignTablePage((p) => Math.min(courseAssignTotalPages, p + 1))}
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="saas-table-wrap">
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>Case Study</th>
                        <th>Recipient</th>
                        <th>Assigned By</th>
                        <th>Due Date</th>
                        <th>Notes</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedAssignments.map((a) => (
                        <tr key={a.id}>
                          <td>
                            <strong>
                              {a.case_study?.emoji || '🔎'} {a.case_study?.title || a.case_study_id}
                            </strong>
                          </td>
                          <td>
                            {a.assignee?.full_name || a.assignee?.email || a.assignee_id}{' '}
                            {a.assignee?.role && (
                              <span className={`saas-role-pill saas-role-${a.assignee.role}`}>
                                {a.assignee.role}
                              </span>
                            )}
                          </td>
                          <td className="saas-muted">
                            {a.assigner?.full_name || a.assigner?.email || '—'}
                          </td>
                          <td className="saas-muted">{a.due_date || '—'}</td>
                          <td className="saas-muted">{a.notes || '—'}</td>
                          <td>
                            <button
                              type="button"
                              className="saas-icon-btn saas-icon-btn-danger"
                              title="Remove Case Assignment"
                              aria-label="Remove Case Assignment"
                              disabled={busyId === a.id}
                              onClick={() => handleRemoveAssignment(a.id)}
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6" />
                                <path d="M14 11v6" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                      {pagedAssignments.length === 0 && (
                        <tr>
                          <td colSpan={6} className="saas-muted" style={{ textAlign: 'center', padding: '24px' }}>
                            No assignments yet. Use the <strong>Assign</strong> button on any published Case Study.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {assignTotalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                    <span className="micro-label">
                      PAGE {safeAssignPage} OF {assignTotalPages} ({assignments.length} ASSIGNMENTS · {TABLE_PAGE_SIZE} PER PAGE)
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeAssignPage <= 1}
                        onClick={() => setAssignTablePage((p) => Math.max(1, p - 1))}
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeAssignPage >= assignTotalPages}
                        onClick={() => setAssignTablePage((p) => Math.min(assignTotalPages, p + 1))}
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </article>
      )}

      {activeTab === 'assignments' && isLearner && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">
                {isInstructor ? 'ASSIGNED BY ADMIN TO YOU' : 'YOUR GUIDED TRAINING QUEUE'}
              </span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                {myAssignmentsTab === 'courses'
                  ? isInstructor
                    ? `Assigned Courses (${myDirectCourseAssignments.length})`
                    : `My Assigned Courses (${myDirectCourseAssignments.length})`
                  : isInstructor
                    ? `Assigned Case Studies (${myDirectAssignments.length})`
                    : `My Assigned Case Studies (${myDirectAssignments.length})`}
              </strong>
            </div>
            <div className="saas-auth-tabs" role="tablist" aria-label="Filter assignments by type">
              <button
                type="button"
                role="tab"
                aria-selected={myAssignmentsTab === 'cases'}
                className={`saas-tab-btn ${myAssignmentsTab === 'cases' ? 'active' : ''}`}
                onClick={() => {
                  setMyAssignmentsTab('cases');
                  setAssignTablePage(1);
                }}
              >
                🔎 Case Studies ({myDirectAssignments.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={myAssignmentsTab === 'courses'}
                className={`saas-tab-btn ${myAssignmentsTab === 'courses' ? 'active' : ''}`}
                onClick={() => {
                  setMyAssignmentsTab('courses');
                  setCourseAssignTablePage(1);
                }}
              >
                🎓 Courses ({myDirectCourseAssignments.length})
              </button>
            </div>
          </div>

          <div className="card-body">
            {myAssignmentsTab === 'courses' ? (
              <>
                <div className="saas-table-wrap">
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Category</th>
                        <th>Modules</th>
                        <th>Progress</th>
                        <th>Due Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedMyDirectCourseAssignments.map((a) => {
                        const cr = a.course;
                        if (!cr) return null;
                        const cStatus = getCourseProgress(cr.id);
                        const nextStatus: CourseProgressStatus =
                          cStatus === 'pending'
                            ? 'in_progress'
                            : cStatus === 'in_progress'
                              ? 'completed'
                              : 'pending';
                        const nextLabel =
                          nextStatus === 'in_progress'
                            ? 'mark in progress'
                            : nextStatus === 'completed'
                              ? 'mark completed'
                              : 'reset to pending';
                        return (
                          <tr key={a.id}>
                            <td>
                              <strong>
                                {cr.emoji} {cr.title}
                              </strong>
                              <div className="saas-muted" style={{ fontSize: '12px' }}>
                                {cr.level} · {cr.length_tier} · {cr.activity_count} Case Stud
                                {cr.activity_count === 1 ? 'y' : 'ies'}
                              </div>
                              {a.notes && (
                                <div className="saas-muted" style={{ fontSize: '11.5px', marginTop: '3px', color: '#065f46' }}>
                                  <strong>Note:</strong> {a.notes}
                                </div>
                              )}
                            </td>
                            <td>{cr.category}</td>
                            <td>
                              {cr.module_count} {cr.module_count === 1 ? 'Module' : 'Modules'}
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`saas-status-pill saas-progress-${cStatus} saas-progress-btn`}
                                title={`Click to ${nextLabel}`}
                                onClick={() => handleUpdateCourseProgress(cr.id, nextStatus)}
                              >
                                {cStatus === 'completed'
                                  ? '✓ Completed'
                                  : cStatus === 'in_progress'
                                    ? '● In Progress'
                                    : '○ Pending'}
                              </button>
                            </td>
                            <td className="saas-muted">{a.due_date || '—'}</td>
                            <td>
                              <div className="saas-row-actions">
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => openCourseViewer(cr, 'assignments')}
                                >
                                  {isInstructor ? 'Inspect →' : 'Open →'}
                                </button>
                                {isInstructor && (
                                  <button
                                    type="button"
                                    className="saas-icon-btn saas-icon-btn-primary"
                                    data-tooltip="Assign Course to Students"
                                    aria-label="Assign Course to Students"
                                    onClick={() => setAssignCourseTarget(cr)}
                                  >
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                      <circle cx="9" cy="7" r="4" />
                                      <line x1="19" y1="8" x2="19" y2="14" />
                                      <line x1="22" y1="11" x2="16" y2="11" />
                                    </svg>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {myDirectCourseAssignments.length === 0 && (
                        <tr>
                          <td colSpan={6} className="saas-muted" style={{ textAlign: 'center', padding: '26px' }}>
                            {isInstructor
                              ? 'No Courses have been assigned to you by an Admin yet.'
                              : 'You have no assigned Courses yet. Check back soon or explore the Courses tab!'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {myDirectCourseAssignTotalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                    <span className="micro-label">
                      PAGE {safeMyDirectCourseAssignPage} OF {myDirectCourseAssignTotalPages} ({myDirectCourseAssignments.length} COURSES · {TABLE_PAGE_SIZE} PER PAGE)
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeMyDirectCourseAssignPage <= 1}
                        onClick={() => setCourseAssignTablePage((p) => Math.max(1, p - 1))}
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeMyDirectCourseAssignPage >= myDirectCourseAssignTotalPages}
                        onClick={() => setCourseAssignTablePage((p) => Math.min(myDirectCourseAssignTotalPages, p + 1))}
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="saas-table-wrap">
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>Case Study</th>
                        <th>Category</th>
                        <th>Records</th>
                        <th>Due Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedMyDirectAssignments.map((a) => {
                        const c = a.case_study;
                        if (!c) return null;
                        return (
                          <tr key={a.id}>
                            <td>
                              <strong>
                                {c.emoji} {c.title}
                              </strong>
                              <div className="saas-muted" style={{ fontSize: '12px' }}>
                                {c.level} · {c.estimated_time || c.stats}
                              </div>
                              {a.notes && (
                                <div className="saas-muted" style={{ fontSize: '11.5px', marginTop: '3px', color: '#065f46' }}>
                                  <strong>Note:</strong> {a.notes}
                                </div>
                              )}
                            </td>
                            <td>{c.category}</td>
                            <td>{c.record_count}</td>
                            <td className="saas-muted">{a.due_date || '—'}</td>
                            <td>
                              <div className="saas-row-actions">
                                <Link
                                  href={`/case-studio?caseId=${encodeURIComponent(c.id)}&from=dashboard&returnTo=${encodeURIComponent('/dashboard?tab=assignments')}`}
                                  className="btn btn-primary btn-sm"
                                >
                                  {isInstructor ? 'Inspect →' : 'Launch →'}
                                </Link>
                                {isInstructor && (
                                  <button
                                    type="button"
                                    className="saas-icon-btn saas-icon-btn-primary"
                                    data-tooltip="Assign Case Study to Students"
                                    aria-label="Assign Case Study to Students"
                                    onClick={() => setAssignTarget(c)}
                                  >
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                      <circle cx="9" cy="7" r="4" />
                                      <line x1="19" y1="8" x2="19" y2="14" />
                                      <line x1="22" y1="11" x2="16" y2="11" />
                                    </svg>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {myDirectAssignments.length === 0 && (
                        <tr>
                          <td colSpan={5} className="saas-muted" style={{ textAlign: 'center', padding: '26px' }}>
                            {isInstructor
                              ? 'No Case Studies have been assigned to you by an Admin yet.'
                              : 'You have no assigned Case Studies yet. Check back soon or explore the Dashboard Library tab!'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {myDirectAssignTotalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                    <span className="micro-label">
                      PAGE {safeMyDirectAssignPage} OF {myDirectAssignTotalPages} ({myDirectAssignments.length} ASSIGNED · {TABLE_PAGE_SIZE} PER PAGE)
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeMyDirectAssignPage <= 1}
                        onClick={() => setAssignTablePage((p) => Math.max(1, p - 1))}
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeMyDirectAssignPage >= myDirectAssignTotalPages}
                        onClick={() => setAssignTablePage((p) => Math.min(myDirectAssignTotalPages, p + 1))}
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </article>
      )}

      {/* ===================== INSTRUCTOR TAB: MY USERS (CREATE + ASSIGNED ROSTER) ===================== */}
      {isInstructor && activeTab === 'students' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <article className="paper-card">
            <div className="card-band">
              <div>
                <span className="micro-label">INSTRUCTOR ADMINISTRATION · CREATE USER</span>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  Add a New Learner to Your Roster
                </strong>
              </div>
            </div>
            <div className="card-body">
              <form
                onSubmit={handleInstructorCreateUser}
                autoComplete="off"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '12px',
                  alignItems: 'end',
                }}
              >
                <label className="saas-field">
                  <span className="micro-label">FULL NAME</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="e.g., Sofia Rivera"
                    autoComplete="off"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    required
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">EMAIL ADDRESS</span>
                  <input
                    type="email"
                    className="saas-input"
                    placeholder="learner@example.com"
                    autoComplete="off"
                    value={newStudentEmail}
                    onChange={(e) => setNewStudentEmail(e.target.value)}
                    required
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">TEMPORARY PASSWORD</span>
                  <input
                    type="password"
                    className="saas-input"
                    placeholder="Min 6 characters"
                    autoComplete="new-password"
                    minLength={6}
                    value={newStudentPassword}
                    onChange={(e) => setNewStudentPassword(e.target.value)}
                    required
                  />
                </label>
                <div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    style={{ width: '100%', justifyContent: 'center', height: '38px' }}
                    disabled={creatingStudent}
                  >
                    {creatingStudent ? 'Creating…' : '+ Create & Link User'}
                  </button>
                </div>
              </form>
            </div>
          </article>

          <article className="paper-card">
            <div className="card-band">
              <div>
                <span className="micro-label">MY USERS ROSTER</span>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  Users Created by You or Assigned by Admin ({effectiveLinkedStudents.length})
                </strong>
              </div>
            </div>
          <div className="card-body">
            <div className="saas-table-wrap">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Assigned Case Studies</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedLinkedStudents.map((st) => {
                    const stAssignments = instructorSentAssignments.filter(
                      (a) => a.assignee_id === st.id
                    );
                    const stCourseAssignments = instructorSentCourseAssignments.filter(
                      (a) => a.assignee_id === st.id
                    );
                    return (
                      <tr key={st.id}>
                        <td>
                          <strong>{st.full_name || '—'}</strong>
                        </td>
                        <td>{st.email}</td>
                        <td>
                          {stAssignments.length === 0 && stCourseAssignments.length === 0 ? (
                            <span className="saas-muted">None assigned yet</span>
                          ) : (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                              {stCourseAssignments.map((a) => {
                                const stStatus = getCourseProgress(a.course_id, st.id);
                                const statusTag =
                                  stStatus === 'completed'
                                    ? '✓ Completed'
                                    : stStatus === 'in_progress'
                                      ? 'In Progress'
                                      : 'Pending';
                                return (
                                  <span key={`ca-${a.id}`} className="saas-chip">
                                    🎓 {a.course?.title || a.course_id} ·{' '}
                                    <span className={`saas-status-pill saas-progress-${stStatus}`} style={{ fontSize: '10px', padding: '1px 6px' }}>
                                      {statusTag}
                                    </span>
                                    <button
                                      type="button"
                                      style={{
                                        marginLeft: '6px',
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        color: '#b91c1c',
                                        fontWeight: 700,
                                      }}
                                      title="Remove course assignment"
                                      onClick={() => handleRemoveCourseAssignment(a.id)}
                                    >
                                      ×
                                    </button>
                                  </span>
                                );
                              })}
                              {stAssignments.map((a) => (
                                <span key={a.id} className="saas-chip">
                                  {a.case_study?.title || a.case_study_id}
                                  <button
                                    type="button"
                                    style={{
                                      marginLeft: '6px',
                                      border: 'none',
                                      background: 'transparent',
                                      cursor: 'pointer',
                                      color: '#b91c1c',
                                      fontWeight: 700,
                                    }}
                                    title="Remove assignment"
                                    onClick={() => handleRemoveAssignment(a.id)}
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {pagedLinkedStudents.length === 0 && (
                    <tr>
                      <td colSpan={3} className="saas-muted" style={{ textAlign: 'center', padding: '24px' }}>
                        No users in your roster yet. Use the form above to create a new learner, or have an Admin link students to you.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {studentsTotalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                <span className="micro-label">
                  PAGE {safeStudentsPage} OF {studentsTotalPages} ({effectiveLinkedStudents.length} USERS · {TABLE_PAGE_SIZE} PER PAGE)
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeStudentsPage <= 1}
                    onClick={() => setStudentsTablePage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeStudentsPage >= studentsTotalPages}
                    onClick={() => setStudentsTablePage((p) => Math.min(studentsTotalPages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
        </div>
      )}

      {/* ===================== ADMIN & INSTRUCTOR DEDICATED PAGE: CREATE CASE STUDY ===================== */}
      {canCreateContent && activeTab === 'create-case' && (
        <AdminCaseCreatorPage
          backLabel={
            creatorReturnTab === 'library' ? '← Back to Library' : '← Back to Case Studies'
          }
          onBack={() => selectTab(creatorReturnTab)}
          onPublished={async (item) => {
            selectTab(creatorReturnTab);
            setBanner({
              type: 'ok',
              text: `Published "${item.title}" to the Supabase Library! You can now assign it below.`,
            });
            await loadAll();
            setAssignTarget(item);
          }}
        />
      )}

      {/* Modals */}
      {assignTarget && (
        <AssignCaseModal
          caseStudy={assignTarget}
          assignerRole={effectiveRole}
          eligibleRecipients={eligibleAssignRecipients}
          onClose={() => setAssignTarget(null)}
          onAssigned={async () => {
            setBanner({
              type: 'ok',
              text: `Assigned "${assignTarget.title}" successfully.`,
            });
            await loadAll();
          }}
        />
      )}

      {assignCourseTarget && (
        <AssignCourseModal
          course={assignCourseTarget}
          assignerRole={effectiveRole}
          eligibleRecipients={eligibleAssignRecipients}
          onClose={() => setAssignCourseTarget(null)}
          onAssigned={async () => {
            setBanner({
              type: 'ok',
              text: `Assigned course "${assignCourseTarget.title}" successfully.`,
            });
            await loadAll();
          }}
        />
      )}
        </section>
      </div>

      <footer className="home-footer">
        <span className="micro-label">
          CASE ARCHIVE · SAAS DASHBOARD · {publishedCount} PUBLISHED CASE STUDIES
        </span>
        <span className="micro-label">
          SUPABASE AUTH &amp; POSTGRES · ROLE-BASED GUIDED TRAINING
        </span>
      </footer>
      </main>
    </div>
  );
}
