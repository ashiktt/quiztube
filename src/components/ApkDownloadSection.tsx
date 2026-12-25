'use client';

import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  X,
  ExternalLink,
  Info,
  Sparkles,
  Layers,
  ArrowRight,
  HardDrive,
  Calendar,
} from 'lucide-react';
import { APK_CONFIG } from '@/config/apk';

interface ApkDownloadSectionProps {
  isOpen?: boolean;
  onClose?: () => void;
  isStandalonePage?: boolean;
}

export function ApkDownloadSection({
  isOpen = true,
  onClose,
  isStandalonePage = false,
}: ApkDownloadSectionProps) {
  const [downloadStarted, setDownloadStarted] = useState(false);

  if (!isOpen && !isStandalonePage) return null;

  const handleDownload = () => {
    setDownloadStarted(true);
    // Trigger download
    const link = document.createElement('a');
    link.href = APK_CONFIG.downloadUrl;
    link.download = 'QuizTube.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const content = (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-xl space-y-3">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md">
            Official Release
          </span>
          <span className="text-xs text-[var(--text-muted)] font-mono">
            v{APK_CONFIG.version}
          </span>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          Download Saberio AI for Android
        </h2>

        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          Install the Android app for offline study set caching, lecture quizzes, and AI Tutor access on mobile.
        </p>

        {/* Quick Specs */}
        <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-[var(--text-secondary)]">
          <span className="px-2.5 py-1 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md inline-flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>{APK_CONFIG.fileSize}</span>
          </span>
          <span className="px-2.5 py-1 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md inline-flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>{APK_CONFIG.minAndroidVersion}</span>
          </span>
          <span className="px-2.5 py-1 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>Updated {APK_CONFIG.releaseDate}</span>
          </span>
        </div>
      </div>

      {/* Main Download Button Card */}
      <div className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl space-y-4 text-center">
        <button
          type="button"
          onClick={handleDownload}
          className="w-full py-3 px-6 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download APK (v{APK_CONFIG.version})</span>
        </button>

        {downloadStarted && (
          <div className="p-3 bg-[var(--success-soft)] border border-[var(--success-border)] rounded-lg text-xs text-[var(--success)] flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Download started. Follow the installation steps below.</span>
          </div>
        )}

        {/* Direct Distribution Disclaimer */}
        <div className="p-3.5 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg text-left space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
            <span>Direct distribution notice</span>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
            This APK is signed and distributed directly from the official Saberio AI website (not Google Play Store). It includes full account sync across web and mobile.
          </p>
        </div>
      </div>

      {/* Step-by-Step Installation Guide */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
        <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-purple-600" />
          <span>How to Install on Android (6 Simple Steps)</span>
        </h3>

        <div className="space-y-3">
          {APK_CONFIG.installSteps.map(step => (
            <div
              key={step.stepNumber}
              className="p-3.5 bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl flex items-start gap-3"
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {step.stepNumber}
              </div>
              <div className="space-y-0.5 flex-1 min-w-0 text-left">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* What's New in This Version */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-3">
        <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>What's New in Saberio AI v{APK_CONFIG.version}</span>
        </h3>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
          {APK_CONFIG.changelog.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  if (isStandalonePage) {
    return <div className="py-6 px-3">{content}</div>;
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-4 sm:p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {content}
      </div>
    </div>
  );
}
