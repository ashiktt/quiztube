'use client';

import React, { useState } from 'react';
import {
  Check,
  ShieldCheck,
  ArrowRight,
  X,
  Lock,
  PlaySquare,
  GraduationCap,
  MessageSquareText,
  Layers,
  GitBranch,
  FileDown,
  Loader2,
  Minus,
} from 'lucide-react';
import { StudentUser } from '@/types';

interface ProUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: StudentUser | null;
  user?: StudentUser | null;
  onOpenAuthModal?: () => void;
  onPaymentSuccess?: () => void;
  onUpgradeSuccess?: () => void;
  featureTriggerName?: string;
}

const PRO_FEATURES: {
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    title: '100 daily Quiz Maker runs',
    desc: 'Increased from 2/day on Free (resets 12:00 AM IST).',
    icon: PlaySquare,
  },
  {
    title: '100 daily Question Solver runs',
    desc: 'Mark-scaled model answers (2, 5, 10, 15 M) from PDFs or images.',
    icon: GraduationCap,
  },
  {
    title: 'Full AI Tutor access',
    desc: 'Socratic and Direct tutoring grounded in your study materials.',
    icon: MessageSquareText,
  },
  {
    title: 'Flashcards & active recall',
    desc: 'Spaced-repetition review decks with mastery tracking.',
    icon: Layers,
  },
  {
    title: 'Visual cheatsheets & diagrams',
    desc: 'Mermaid flowcharts, formulas, comparison matrices, and pitfalls.',
    icon: GitBranch,
  },
  {
    title: 'Exportable study booklets',
    desc: 'Download PDF assessments, Anki decks, and Markdown notes.',
    icon: FileDown,
  },
];

export function ProUpgradeModal({
  isOpen,
  onClose,
  currentUser,
  user,
  onOpenAuthModal,
  onPaymentSuccess,
  onUpgradeSuccess,
  featureTriggerName,
}: ProUpgradeModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeStudent = currentUser ?? user ?? null;
  const notifySuccess = onUpgradeSuccess ?? onPaymentSuccess;

  if (!isOpen) return null;

  const handleUpgradeClick = async () => {
    if (!activeStudent) {
      onClose();
      if (onOpenAuthModal) onOpenAuthModal();
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: activeStudent.id,
          userEmail: activeStudent.email,
          userName: activeStudent.fullName,
          plan: 'pro',
          period: 'monthly_30d',
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || 'Failed to initialize payment order.');
      }

      if (orderData.isTestMode) {
        const verifyRes = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: activeStudent.id,
            userEmail: activeStudent.email,
            razorpay_order_id: orderData.orderId,
            razorpay_payment_id: `pay_sandbox_${Date.now()}`,
            razorpay_signature: 'sandbox_verified_signature',
          }),
        });

        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          if (notifySuccess) notifySuccess();
          onClose();
          return;
        }
      }

      const loadScript = () =>
        new Promise<boolean>(resolve => {
          if ((window as any).Razorpay) {
            resolve(true);
            return;
          }
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });

      const scriptLoaded = await loadScript();
      if (!scriptLoaded) {
        throw new Error('Unable to load payment gateway. Check your internet connection.');
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Saberio AI',
        description: 'Saberio AI Pro 30-Day Pass (₹149)',
        image: '/icon.png',
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: activeStudent.id,
                userEmail: activeStudent.email,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              if (notifySuccess) notifySuccess();
              onClose();
            } else {
              setErrorMessage(verifyData.error || 'Payment verification failed.');
            }
          } catch (err: any) {
            setErrorMessage(err.message || 'Verification error.');
          }
        },
        prefill: {
          name: activeStudent.fullName || '',
          email: activeStudent.email || '',
        },
        theme: { color: '#0f766e' },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      console.error('Payment initiation error:', err);
      setErrorMessage(err.message || 'Payment initiation failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pro-modal-title"
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-2xl shadow-xl overflow-hidden relative max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-[var(--border-default)] flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5">
            <span className="inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md">
              Saberio AI Pro
            </span>
            <h2
              id="pro-modal-title"
              className="text-xl font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Higher daily limits for intensive exam prep
            </h2>
            {featureTriggerName && (
              <p className="text-xs text-[var(--warning)] font-medium">
                {featureTriggerName} requires an active Pro pass.
              </p>
            )}
            <div className="flex items-baseline gap-1.5 pt-1 tabular-nums">
              <span className="text-3xl font-semibold text-[var(--text-primary)]">₹149</span>
              <span className="text-xs text-[var(--text-muted)]">/ 30 days (one-time pass)</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
          {errorMessage && (
            <div
              role="alert"
              className="p-3 bg-[var(--danger-soft)] border border-[var(--danger-border)] rounded-lg text-xs text-[var(--danger)]"
            >
              {errorMessage}
            </div>
          )}

          {/* Included Features */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PRO_FEATURES.map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
                className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] flex items-start gap-2.5"
              >
                <Icon className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">{title}</h3>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Comparison Table */}
          <div className="border border-[var(--border-default)] rounded-lg overflow-hidden text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-default)]">
                  <th className="px-3.5 py-2 font-medium text-[var(--text-muted)]">Quota</th>
                  <th className="px-3.5 py-2 font-medium text-[var(--text-secondary)] text-center">
                    Free (₹0)
                  </th>
                  <th className="px-3.5 py-2 font-semibold text-[var(--accent-text)] text-center">
                    Pro (₹149)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] tabular-nums">
                <tr>
                  <td className="px-3.5 py-2 text-[var(--text-secondary)]">Quiz Maker</td>
                  <td className="px-3.5 py-2 text-center text-[var(--text-muted)]">2 / day</td>
                  <td className="px-3.5 py-2 text-center font-medium text-[var(--text-primary)]">
                    100 / day
                  </td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2 text-[var(--text-secondary)]">Question Solver</td>
                  <td className="px-3.5 py-2 text-center text-[var(--text-muted)]">2 / day</td>
                  <td className="px-3.5 py-2 text-center font-medium text-[var(--text-primary)]">
                    100 / day
                  </td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2 text-[var(--text-secondary)]">AI Tutor</td>
                  <td className="px-3.5 py-2 text-center text-[var(--text-muted)]">
                    <Minus className="w-3.5 h-3.5 mx-auto" />
                  </td>
                  <td className="px-3.5 py-2 text-center font-medium text-[var(--success)]">
                    <Check className="w-3.5 h-3.5 mx-auto" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--success)]" />
              Instant activation after verification
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              Secured by Razorpay
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--border-default)] bg-[var(--bg-subtle)] flex flex-col-reverse sm:flex-row items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg transition-colors"
          >
            Not now
          </button>

          <button
            type="button"
            onClick={handleUpgradeClick}
            disabled={isLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-sm rounded-lg transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing…</span>
              </>
            ) : (
              <>
                <span>Continue to payment · ₹149</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
