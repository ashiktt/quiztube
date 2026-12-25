'use client';

import React, { useState, useEffect } from 'react';
import { StudentUser, UserUsageSummary } from '@/types';
import { APK_CONFIG } from '@/config/apk';
import { LegalModalType } from './LegalModals';
import { isUserAdmin } from '@/config/admin';
import { SUBSCRIPTION_ENABLED } from '@/config/subscription';
import {
  getConnectedProviders,
  signOutAllSessions,
  updateStudentPassword,
} from '@/lib/auth';
import {
  Shield,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Mail,
  ChevronDown,
  ChevronUp,
  X,
  Smartphone,
} from 'lucide-react';

interface AccountSubscriptionViewProps {
  user: StudentUser | null;
  usageSummary: UserUsageSummary | null;
  isPro: boolean;
  onOpenUpgradeModal: () => void;
  onOpenApkModal: () => void;
  onOpenLegalModal: (type: LegalModalType) => void;
  onLogout: () => void;
  onClose: () => void;
}

export function AccountSubscriptionView({
  user,
  usageSummary,
  isPro,
  onOpenUpgradeModal,
  onOpenApkModal,
  onOpenLegalModal,
  onLogout,
  onClose,
}: AccountSubscriptionViewProps) {
  const isAdmin = user?.isAdmin || usageSummary?.isAdmin || isUserAdmin(user?.email);

  const [connectedProviders, setConnectedProviders] = useState<string[]>(['email']);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [isGlobalSignOutLoading, setIsGlobalSignOutLoading] = useState(false);

  useEffect(() => {
    getConnectedProviders().then(providers => {
      if (providers.length > 0) setConnectedProviders(providers);
    });
  }, []);

  const hasGoogle = connectedProviders.includes('google');
  const hasEmail = connectedProviders.includes('email');

  const quizUsed = usageSummary?.quizAiUsed ?? 0;
  const quizLimit = usageSummary?.quizAiLimit ?? (isAdmin ? 1000 : isPro ? 100 : 2);
  const quizRemaining = usageSummary?.quizAiRemaining ?? Math.max(0, quizLimit - quizUsed);

  const solverUsed = usageSummary?.questionSolverUsed ?? 0;
  const solverLimit = usageSummary?.questionSolverLimit ?? (isAdmin ? 1000 : isPro ? 100 : 2);
  const solverRemaining = usageSummary?.questionSolverRemaining ?? Math.max(0, solverLimit - solverUsed);

  const expiryFormatted = usageSummary?.subscription?.expiryDate
    ? new Date(usageSummary.subscription.expiryDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(null);

    if (!newPassword.trim()) {
      setPwdError('Enter a new password.');
      return;
    }
    if (newPassword.length < 6) {
      setPwdError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('Passwords do not match.');
      return;
    }

    setPwdLoading(true);
    try {
      const { success, error } = await updateStudentPassword(newPassword);
      if (error) {
        setPwdError(error);
      } else if (success) {
        setPwdSuccess('Password updated.');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          setShowPasswordSection(false);
          setPwdSuccess(null);
        }, 1800);
      }
    } catch (err: any) {
      setPwdError(err?.message || 'Failed to update password.');
    } finally {
      setPwdLoading(false);
    }
  };

  const handleGlobalSignOut = async () => {
    if (!window.confirm('Sign out of all active devices?')) return;
    setIsGlobalSignOutLoading(true);
    try {
      await signOutAllSessions();
    } finally {
      setIsGlobalSignOutLoading(false);
      onLogout();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-[var(--bg-surface)] border border-[var(--border-default)] w-full max-w-2xl max-h-[90vh] rounded-2xl flex flex-col shadow-xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName || 'User avatar'}
                className="w-10 h-10 rounded-lg object-cover border border-[var(--border-default)] shrink-0"
                onError={e => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-[var(--accent)] flex items-center justify-center text-white font-semibold text-base shrink-0">
                {user?.fullName ? user.fullName[0].toUpperCase() : user?.email ? user.email[0].toUpperCase() : 'U'}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-[var(--text-primary)] truncate">
                  {user?.fullName || user?.email?.split('@')[0] || 'My Account'}
                </h2>
                {SUBSCRIPTION_ENABLED && (
                  <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]">
                    {isAdmin ? 'Admin' : isPro ? 'Pro' : 'Free'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {user?.email || 'Synced across web and Android'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-lg transition-colors"
            aria-label="Close account modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 scrollbar-thin">
          {/* Plan summary */}
          <div className="p-4 sm:p-5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
                {SUBSCRIPTION_ENABLED ? 'Active plan' : 'Account status'}
              </span>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {SUBSCRIPTION_ENABLED
                  ? isAdmin
                    ? 'Saberio AI Pro (Admin)'
                    : isPro
                    ? 'Saberio AI Pro · ₹149 / 30 days'
                    : 'Saberio AI Free · ₹0'
                  : 'Student account active'}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {SUBSCRIPTION_ENABLED
                  ? isAdmin
                    ? 'Full administrator limits active.'
                    : isPro
                    ? expiryFormatted
                      ? `Valid until ${expiryFormatted}.`
                      : 'Active 30-day pass with 100 daily generations.'
                    : 'Includes 2 Quiz Maker and 2 Question Solver generations per day.'
                  : 'Quizzes, solved exams, and tutor conversations sync automatically.'}
              </p>
            </div>

            {SUBSCRIPTION_ENABLED && !isAdmin && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUpgradeModal();
                }}
                className="px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium rounded-lg transition-colors shrink-0"
              >
                {isPro ? 'Renew pass' : 'Upgrade · ₹149'}
              </button>
            )}
          </div>

          {/* Usage breakdown */}
          <div className="p-4 sm:p-5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">Daily usage</h4>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">Resets 12:00 AM IST</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-[var(--text-secondary)] font-medium">Quiz Maker</span>
                  <span className="text-[var(--text-primary)]">
                    {isAdmin ? 'Admin quota' : `${quizUsed} used · ${quizRemaining} left`}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] transition-all"
                    style={{ width: isAdmin ? '12%' : `${Math.min(100, (quizUsed / Math.max(1, quizLimit)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-[var(--text-secondary)] font-medium">Question Solver</span>
                  <span className="text-[var(--text-primary)]">
                    {isAdmin ? 'Admin quota' : `${solverUsed} used · ${solverRemaining} left`}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] transition-all"
                    style={{ width: isAdmin ? '12%' : `${Math.min(100, (solverUsed / Math.max(1, solverLimit)) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Security & Providers */}
          <div className="p-4 sm:p-5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--text-muted)]" />
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">Security &amp; sign-in</h4>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-default)] text-[var(--text-secondary)]">
                JWT + MongoDB
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {hasGoogle && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-md text-[var(--text-secondary)]">
                  <span>Google OAuth</span>
                </span>
              )}
              {hasEmail && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-md text-[var(--text-secondary)]">
                  <Mail className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Email &amp; password</span>
                </span>
              )}
            </div>

            <div className="pt-3 border-t border-[var(--border-default)]">
              <button
                type="button"
                onClick={() => setShowPasswordSection(!showPasswordSection)}
                className="w-full flex items-center justify-between text-xs font-medium text-[var(--accent-text)] hover:underline"
              >
                <span className="inline-flex items-center gap-2">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Change password</span>
                </span>
                {showPasswordSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showPasswordSection && (
                <form
                  onSubmit={handleUpdatePassword}
                  className="mt-3 p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] space-y-3"
                >
                  {pwdError && (
                    <div className="p-2.5 bg-[var(--danger-soft)] border border-[var(--danger-border)] rounded-md flex items-center gap-2 text-xs text-[var(--danger)]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{pwdError}</span>
                    </div>
                  )}
                  {pwdSuccess && (
                    <div className="p-2.5 bg-[var(--success-soft)] border border-[var(--success-border)] rounded-md flex items-center gap-2 text-xs text-[var(--success)]">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{pwdSuccess}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1">
                        New password
                      </label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1">
                        Confirm password
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={pwdLoading}
                    className="px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-60"
                  >
                    {pwdLoading ? 'Updating…' : 'Save new password'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Android App row */}
          <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[var(--bg-subtle)] text-[var(--accent-text)]">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-xs font-semibold text-[var(--text-primary)]">Saberio AI for Android</h5>
                <p className="text-[11px] text-[var(--text-muted)]">
                  APK v{APK_CONFIG.version} · {APK_CONFIG.fileSize}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenApkModal();
              }}
              className="px-3 py-1.5 bg-[var(--bg-subtle)] hover:bg-[var(--bg-muted)] border border-[var(--border-default)] text-[var(--text-primary)] font-medium text-xs rounded-lg transition-colors"
            >
              Download
            </button>
          </div>

          {/* Legal Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--text-muted)] pt-1">
            <button
              type="button"
              onClick={() => onOpenLegalModal('terms')}
              className="hover:text-[var(--text-primary)] underline underline-offset-2"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('privacy')}
              className="hover:text-[var(--text-primary)] underline underline-offset-2"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('refund')}
              className="hover:text-[var(--text-primary)] underline underline-offset-2"
            >
              Refund policy
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--border-default)] bg-[var(--bg-subtle)] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[var(--danger)] hover:bg-[var(--danger-soft)] rounded-lg text-xs font-medium transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>

            <button
              type="button"
              onClick={handleGlobalSignOut}
              disabled={isGlobalSignOutLoading}
              className="px-2.5 py-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs transition-colors disabled:opacity-50"
            >
              {isGlobalSignOutLoading ? 'Signing out…' : 'All devices'}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)] border border-[var(--border-default)] text-[var(--text-primary)] rounded-lg text-xs font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
