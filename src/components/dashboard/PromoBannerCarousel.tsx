'use client';

import React, { useEffect, useState } from 'react';
import type { UserRole } from '@/types/saas';

export type PromoTargetTab =
  | 'library'
  | 'courses'
  | 'outreach'
  | 'scripts'
  | 'magazines'
  | 'merge-pdf';

interface PromoSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  targetTab: PromoTargetTab;
  imageSrc: string;
  imageAlt: string;
}

interface PromoBannerCarouselProps {
  role: UserRole;
  onNavigate: (tab: PromoTargetTab) => void;
}

function getSlidesForRole(role: UserRole): PromoSlide[] {
  const isAdmin = role === 'admin';
  const isInstructor = role === 'instructor';

  return [
    {
      id: 'case-studies',
      eyebrow: isAdmin
        ? 'SHARED TRAINING LIBRARY'
        : isInstructor
          ? 'COACHING & CASE ASSIGNMENTS'
          : 'INTERACTIVE SKILL MASTERY',
      title: 'Master Real-World Decisions Through Interactive Case Studies',
      description: isAdmin
        ? 'Curate 740+ investigative case studies and structured multi-module courses, publish to the library, and assign tracks to instructors and learners.'
        : isInstructor
          ? 'Assign targeted case studies and modular courses to your linked students, track progress, and guide practical executive discussions.'
          : 'Step inside real-world business, sales, science, and language scenarios—analyze evidence, test your judgment, and build applied mastery.',
      ctaLabel: 'Explore Case Library →',
      targetTab: 'library',
      imageSrc: '/banners/banner-case-studies.jpg',
      imageAlt: 'Interactive Case Studies and Guided Courses workspace',
    },
    {
      id: 'outreach-crm',
      eyebrow: 'PERSONAL WORK TOOL · CRM PIPELINE',
      title: 'Run Your Entire Outreach Pipeline on a Drag-and-Drop Kanban Board',
      description:
        'Organize decision-maker leads across every stage from New to Won or Lost/Dropped, store up to 3 emails and 3 phones per profile, and import AI-researched lists in seconds.',
      ctaLabel: 'Open Outreach Pipeline →',
      targetTab: 'outreach',
      imageSrc: '/banners/banner-outreach-crm.jpg',
      imageAlt: 'Minimalist Outreach Kanban Pipeline and Lead Profiles',
    },
    {
      id: 'script-studio',
      eyebrow: 'PERSONAL WORK TOOL · VIDEO PRODUCTION',
      title: 'Turn Complex Topics Into Teleprompter-Ready YouTube Scripts',
      description:
        'Generate original, beginner-friendly spoken scripts with our AI prompt, rehearse slide-by-slide with live word-reveal animations and overlays, and export print-ready script PDFs.',
      ctaLabel: 'Launch Script Studio →',
      targetTab: 'scripts',
      imageSrc: '/banners/banner-script-studio.jpg',
      imageAlt: 'YouTube Script and Teleprompter Presentation Studio',
    },
    {
      id: 'pdf-studio',
      eyebrow: 'PERSONAL WORK TOOL · PUBLISHING & MERGE',
      title: 'Publish Full-Bleed A4 Documents & Merge PDFs in Seconds',
      description:
        'Compose two-column magazines, LaTeX math monographs, and full-bleed cover editions with zero clipping—then combine multiple downloaded PDFs in any exact sequence with Merge PDF.',
      ctaLabel: 'Open PDF Creator →',
      targetTab: 'magazines',
      imageSrc: '/banners/banner-pdf-creator.jpg',
      imageAlt: 'A4 PDF Document Creator and Merge PDF Studio',
    },
  ];
}

export function PromoBannerCarousel({ role, onNavigate }: PromoBannerCarouselProps) {
  const slides = getSlidesForRole(role);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[activeIdx % slides.length];

  const handleManualSelect = (nextIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((nextIdx + slides.length) % slides.length);
    setPaused(true);
  };

  return (
    <section
      className="paper-card promo-banner-card"
      aria-label="Featured platform tools"
      onClick={() => setPaused(true)}
    >
      <div className="promo-banner-grid">
        {/* Left: Editorial Copy & Controls */}
        <div className="promo-banner-copy">
          <div>
            <div className="promo-banner-eyebrow-row">
              <span className="promo-banner-eyebrow">{current.eyebrow}</span>
              {paused ? (
                <button
                  type="button"
                  className="promo-pause-pill"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPaused(false);
                  }}
                  title="Resume automatic sliding"
                >
                  Paused · Resume
                </button>
              ) : (
                <span className="promo-auto-hint">Auto-sliding</span>
              )}
            </div>

            <h2 className="serif-title promo-banner-title">{current.title}</h2>
            <p className="saas-muted promo-banner-desc">{current.description}</p>
          </div>

          <div className="promo-banner-footer">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate(current.targetTab);
              }}
            >
              {current.ctaLabel}
            </button>

            <div className="promo-banner-nav">
              <button
                type="button"
                className="saas-icon-btn"
                aria-label="Previous slide"
                title="Previous slide"
                onClick={(e) => handleManualSelect(activeIdx - 1, e)}
              >
                ‹
              </button>
              <div className="promo-dots" role="tablist" aria-label="Banner slides">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIdx}
                    aria-label={`Slide ${idx + 1}: ${s.title}`}
                    className={`promo-dot ${idx === activeIdx ? 'is-active' : ''}`}
                    onClick={(e) => handleManualSelect(idx, e)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="saas-icon-btn"
                aria-label="Next slide"
                title="Next slide"
                onClick={(e) => handleManualSelect(activeIdx + 1, e)}
              >
                ›
              </button>
            </div>
          </div>
        </div>

        {/* Right: Crisp 16:9 Editorial Artwork */}
        <div className="promo-banner-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={current.id}
            src={current.imageSrc}
            alt={current.imageAlt}
            className="promo-banner-img"
          />
        </div>
      </div>
    </section>
  );
}
