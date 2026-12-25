'use client';

import React from 'react';
import { Download, ExternalLink, Smartphone } from 'lucide-react';
import { ANDROID_APK_URL, APK_CONFIG } from '@/config/apk';

interface FooterProps {
  onSwitchMode?: (mode: 'youtube' | 'examSolver' | 'tutor' | 'copilot') => void;
  onOpenHistory?: () => void;
  onOpenApkModal?: () => void;
  onOpenLegalModal?: (type: 'terms' | 'privacy' | 'refund') => void;
}

export function Footer({
  onSwitchMode,
  onOpenHistory,
  onOpenApkModal,
  onOpenLegalModal,
}: FooterProps) {
  const isApkAvailable = Boolean(ANDROID_APK_URL && ANDROID_APK_URL.trim().length > 0);

  return (
    <footer className="w-full bg-[var(--bg-surface)] border-t border-[var(--border-default)] text-[var(--text-secondary)] text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/icon.png"
                alt="Saberio AI"
                className="w-7 h-7 rounded-lg object-cover border border-[var(--border-default)]"
              />
              <span className="font-semibold text-sm text-[var(--text-primary)]">Saberio AI</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-sm">
              Structured active-recall quizzes, mark-scaled exam solutions, and academic tutoring for university students.
            </p>
            {isApkAvailable && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onOpenApkModal && onOpenApkModal()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-subtle)] hover:bg-[var(--bg-muted)] border border-[var(--border-default)] text-[var(--text-primary)] font-medium rounded-lg transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>Android APK{APK_CONFIG.version ? ` v${APK_CONFIG.version}` : ''}</span>
                  <Download className="w-3 h-3 text-[var(--text-muted)]" />
                </button>
              </div>
            )}
          </div>

          {/* Link columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <h4 className="font-semibold text-[var(--text-primary)]">Workspace</h4>
              <ul className="space-y-2 text-[var(--text-muted)]">
                <li>
                  <button type="button" onClick={() => onSwitchMode?.('youtube')} className="hover:text-[var(--text-primary)] transition-colors">
                    Quiz Maker
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSwitchMode?.('examSolver')} className="hover:text-[var(--text-primary)] transition-colors">
                    Question Solver
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSwitchMode?.('tutor')} className="hover:text-[var(--text-primary)] transition-colors">
                    AI Tutor
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSwitchMode?.('copilot')} className="hover:text-[var(--text-primary)] transition-colors">
                    Study Planner
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenHistory?.()} className="hover:text-[var(--text-primary)] transition-colors">
                    Study Library
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-semibold text-[var(--text-primary)]">Resources</h4>
              <ul className="space-y-2 text-[var(--text-muted)]">
                <li>
                  <button type="button" onClick={() => onOpenApkModal?.()} className="hover:text-[var(--text-primary)] transition-colors">
                    Android App
                  </button>
                </li>
                <li>
                  <a
                    href="https://github.com/ashiktt/quiztube"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-semibold text-[var(--text-primary)]">Support</h4>
              <ul className="space-y-2 text-[var(--text-muted)]">
                <li>
                  <a href="mailto:support@quiztube.app" className="hover:text-[var(--text-primary)] transition-colors">
                    Contact Support
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenLegalModal?.('privacy')} className="hover:text-[var(--text-primary)] transition-colors">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenLegalModal?.('terms')} className="hover:text-[var(--text-primary)] transition-colors">
                    Terms of Service
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--border-default)] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[var(--text-muted)]">
          <p>&copy; {new Date().getFullYear()} Saberio AI</p>
          <a
            href="https://personal-portfolio-blue-eight-9p8guawbf5.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
          >
            <span>Built by Ashikur</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
        </div>
      </div>
    </footer>
  );
}
