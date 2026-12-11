'use client';

import { useEffect, useRef } from 'react';
import '@/components/cuedeck/cuedeck.css';
import { CueDeckHeader } from '@/components/cuedeck/CueDeckHeader';
import { CueDeckSetupView } from '@/components/cuedeck/CueDeckSetupView';
import { CueDeckMediaView } from '@/components/cuedeck/CueDeckMediaView';
import { CueDeckStudioView } from '@/components/cuedeck/CueDeckStudioView';
import { CueDeckModals } from '@/components/cuedeck/CueDeckModals';
import { createCueDeckRuntime } from '@/lib/cuedeck/runtime';

export default function CueDeckPage() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    return createCueDeckRuntime(root);
  }, []);

  return (
    <div ref={containerRef} className="cuedeck-root">
      <CueDeckHeader />
      <CueDeckSetupView />
      <CueDeckMediaView />
      <CueDeckStudioView />
      <CueDeckModals />
    </div>
  );
}
