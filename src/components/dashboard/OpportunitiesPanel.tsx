'use client';

import React, { useState } from 'react';
import type { UserRole } from '@/types/saas';

const PAYPAL_EMAIL = 'fmasz6@gmail.com';

interface OpportunitiesPanelProps {
  userEmail: string;
  userRole: UserRole;
  onBanner: (banner: { type: 'ok' | 'error'; text: string }) => void;
}

export function OpportunitiesPanel({
  userEmail,
  userRole,
  onBanner,
}: OpportunitiesPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PAYPAL_EMAIL);
      setCopied(true);
      onBanner({ type: 'ok', text: `Copied ${PAYPAL_EMAIL} to clipboard.` });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onBanner({ type: 'error', text: `Copy manually: ${PAYPAL_EMAIL}` });
    }
  };

  const mailtoSubject = encodeURIComponent(
    'Case Archive Instructor Account Upgrade — Payment Proof ($20)'
  );
  const mailtoBody = encodeURIComponent(
    `Hello,\n\nI just sent the $20 one-time payment via PayPal to ${PAYPAL_EMAIL} to upgrade my Case Archive account to an Instructor account.\n\nMy Case Archive account email: ${userEmail}\nPayPal Transaction ID / Proof: [Attach screenshot or paste transaction ID here]\n\nThank you!`
  );

  const isAlreadyUpgraded = userRole === 'instructor' || userRole === 'admin';

  return (
    <div className="opp-root">
      {/* Editorial Hero Card */}
      <article className="paper-card opp-hero-card">
        <div className="opp-hero-grid">
          <div className="opp-hero-copy">
            <div>
              <div className="opp-eyebrow-row">
                <span className="opp-eyebrow">INSTRUCTOR PROGRAM · ONE-TIME UPGRADE</span>
                {isAlreadyUpgraded && (
                  <span className="saas-status-pill saas-status-published">
                    ✓ Active {userRole === 'admin' ? 'Admin' : 'Instructor'}
                  </span>
                )}
              </div>
              <h1 className="serif-title opp-hero-title">
                Become a Case Archive Instructor
              </h1>
              <p className="saas-muted opp-hero-sub">
                Turn Case Archive into your own guided coaching and training studio. Build
                custom interactive case studies, organize multi-module courses, publish to the
                library, and coach linked students directly on the platform.
              </p>
            </div>

            <div className="opp-price-strip">
              <div>
                <span className="opp-price-amount">$20</span>
                <span className="opp-price-term">one-time payment · no recurring subscription</span>
              </div>
              <a
                href={`mailto:${PAYPAL_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`}
                className="btn btn-primary btn-sm"
              >
                Email Payment Proof →
              </a>
            </div>
          </div>

          <div className="opp-hero-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/banners/banner-instructor-opportunity.jpg"
              alt="Instructor coaching studio desk with structured courses and dossiers"
              className="opp-hero-img"
            />
          </div>
        </div>
      </article>

      {/* Capabilities Unlocked */}
      <section className="opp-benefits-grid" aria-label="Instructor capabilities">
        <article className="paper-card opp-benefit-card">
          <span className="opp-benefit-num">01</span>
          <h2 className="serif-title opp-benefit-title">Create Custom Case Studies</h2>
          <p className="saas-muted opp-benefit-desc">
            Use our AI JSON Case Studio to build tailored, domain-specific case studies with
            evidence exhibits and publish them straight into the shared Library.
          </p>
        </article>

        <article className="paper-card opp-benefit-card">
          <span className="opp-benefit-num">02</span>
          <h2 className="serif-title opp-benefit-title">Build Multi-Module Courses</h2>
          <p className="saas-muted opp-benefit-desc">
            Access Course Studio to curate case studies into structured, multi-module training
            programs customized for your clients or learners.
          </p>
        </article>

        <article className="paper-card opp-benefit-card">
          <span className="opp-benefit-num">03</span>
          <h2 className="serif-title opp-benefit-title">Manage Linked Students</h2>
          <p className="saas-muted opp-benefit-desc">
            Get your own roster of linked students assigned to your account so you can guide
            their learning path and review their active queue.
          </p>
        </article>

        <article className="paper-card opp-benefit-card">
          <span className="opp-benefit-num">04</span>
          <h2 className="serif-title opp-benefit-title">Assign Cases &amp; Courses</h2>
          <p className="saas-muted opp-benefit-desc">
            Dispatch any published Case Study or structured Course directly to your linked
            students in one click to structure weekly coaching sessions.
          </p>
        </article>
      </section>

      {/* PayPal Payment & Activation Card */}
      <article className="paper-card opp-paypal-card">
        <div className="card-band">
          <div>
            <span className="micro-label">HOW TO UPGRADE IN 2 SIMPLE STEPS</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              PayPal One-Time Payment ($20 USD) &amp; Activation
            </strong>
          </div>

          {/* Crisp PayPal Wordmark Logo */}
          <div className="opp-paypal-badge" aria-label="PayPal">
            <svg
              width="20"
              height="24"
              viewBox="0 0 24 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M19.6 6.4C19.2 3.6 16.9 2 13.4 2H6.2C5.6 2 5.1 2.4 5 3L2.1 21.5C2 22 2.4 22.4 2.9 22.4H7.2L8.3 15.5L8.2 15.9C8.3 15.3 8.8 14.9 9.4 14.9H11.9C16.4 14.9 19.9 13.1 20.9 7.8C20.9 7.6 21 7.4 21 7.2C20.6 6.9 20.1 6.6 19.6 6.4Z"
                fill="#003087"
              />
              <path
                d="M19.6 6.4C19.6 6.6 19.5 6.8 19.5 7C18.5 12.2 15 14 10.6 14H8.3C7.7 14 7.2 14.4 7.1 15L5.7 23.7L5.3 26.2C5.2 26.6 5.6 27 6 27H9.6C10.1 27 10.6 26.6 10.6 26.1L10.7 25.9L11.5 20.7L11.6 20.4C11.7 19.9 12.1 19.5 12.6 19.5H13.3C17.2 19.5 20.2 17.9 21.1 13.3C21.5 11.4 21.3 9.8 20.3 8.7C20 8.4 19.8 8.1 19.6 6.4Z"
                fill="#0070BA"
              />
            </svg>
            <span className="opp-paypal-wordmark">
              <span style={{ color: '#003087' }}>Pay</span>
              <span style={{ color: '#0079C1' }}>Pal</span>
            </span>
          </div>
        </div>

        <div className="card-body">
          <div className="opp-steps-grid">
            <div className="opp-step-box">
              <span className="micro-label">STEP 1 · SEND $20 VIA PAYPAL</span>
              <p className="saas-muted" style={{ margin: '6px 0 12px', fontSize: '13.5px' }}>
                Send a <strong>one-time payment of $20 USD</strong> through PayPal to the
                administrator email address below:
              </p>
              <div className="opp-email-row">
                <code className="opp-email-code">{PAYPAL_EMAIL}</code>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void handleCopyEmail()}
                >
                  {copied ? '✓ Copied' : 'Copy Email'}
                </button>
              </div>
            </div>

            <div className="opp-step-box">
              <span className="micro-label">STEP 2 · EMAIL PAYMENT PROOF</span>
              <p className="saas-muted" style={{ margin: '6px 0 12px', fontSize: '13.5px' }}>
                Send a quick email to <strong>{PAYPAL_EMAIL}</strong> attaching your PayPal
                payment screenshot or transaction ID along with your Case Archive login email (
                <code>{userEmail}</code>). Once verified, your account will be upgraded to{' '}
                <strong>Instructor</strong>.
              </p>
              <a
                href={`mailto:${PAYPAL_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`}
                className="btn btn-primary btn-sm"
              >
                ✉️ Send Payment Proof to {PAYPAL_EMAIL}
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
