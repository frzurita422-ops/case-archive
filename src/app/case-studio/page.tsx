'use client';

import { useEffect, useRef } from 'react';
import { DICTIONARY_GENERATOR_PROMPT, TUTOR_SCREENSHARE_PROMPT } from '@/lib/prompts';
import { CaseModal } from '@/components/CaseModal';
import { HomeScreen } from '@/components/HomeScreen';
import { InvestigationHeader } from '@/components/InvestigationHeader';
import { BriefingScreen } from '@/components/BriefingScreen';
import { WorkspaceScreen } from '@/components/WorkspaceScreen';
import { AnnotationToolkit } from '@/components/AnnotationToolkit';
import { CaseInspectPublishBar } from '@/components/CaseInspectPublishBar';
import { createInitialAppState } from '@/lib/stateStore';
import { createHomePageRuntime } from '@/lib/homePageRuntime';

export default function CaseStudioPage() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    const root = containerRef.current;
    if (!root) return;

    const state = createInitialAppState();
    const $ = (id: string) => root.querySelector<HTMLElement>(`#${id}`);
    const runtime = createHomePageRuntime(state, $, {
      dictionaryGeneratorPrompt: DICTIONARY_GENERATOR_PROMPT,
      tutorScreensharePrompt: TUTOR_SCREENSHARE_PROMPT,
    });

    return runtime.bindEvents();
  }, []);

  return (
    <div ref={containerRef}>
      <CaseInspectPublishBar />
      <div id="toast" className="toast hidden" />
      <HomeScreen />
      <InvestigationHeader />
      <BriefingScreen />
      <WorkspaceScreen />
      <CaseModal />
      <AnnotationToolkit />
    </div>
  );
}
