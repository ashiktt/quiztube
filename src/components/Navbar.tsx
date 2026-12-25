'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  PlaySquare,
  GraduationCap,
  MessageSquareText,
  CalendarClock,
  FolderOpen,
  KeyRound,
  User,
  LogOut,
  LogIn,
  Menu,
  X,
  Download,
  ChevronDown,
  Crown,
} from 'lucide-react';
import { StudentUser } from '@/types';
import { SUBSCRIPTION_ENABLED } from '@/config/subscription';
import { isUserAdmin } from '@/config/admin';

interface NavbarProps {
  onOpenApiKeyModal: () => void;
  onOpenHistory: () => void;
  onNewQuiz: () => void;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
  onOpenUpgradeModal?: () => void;
  onOpenApkModal?: () => void;
  onOpenAccountModal?: () => void;
  currentUser: StudentUser | null;
  savedCount: number;
  hasApiKey: boolean;
  isPro?: boolean;
  appMode?: 'youtube' | 'examSolver' | 'tutor' | 'copilot';
  onSwitchMode?: (mode: 'youtube' | 'examSolver' | 'tutor' | 'copilot') => void;
}

const NAV_ITEMS: {
  id: 'youtube' | 'examSolver' | 'tutor' | 'copilot';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'youtube', label: 'Quiz Maker', icon: PlaySquare },
  { id: 'examSolver', label: 'Question Solver', icon: GraduationCap },
  { id: 'tutor', label: 'AI Tutor', icon: MessageSquareText },
  { id: 'copilot', label: 'Planner', icon: CalendarClock },
];

export function Navbar({
  onOpenApiKeyModal,
  onOpenHistory,
  onNewQuiz,
  onOpenAuthModal,
  onSignOut,
  onOpenUpgradeModal,
  onOpenApkModal,
  onOpenAccountModal,
  currentUser,
  savedCount,
  isPro = false,
  appMode = 'youtube',
  onSwitchMode,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setProfileDropdownOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavClick = (mode: 'youtube' | 'examSolver' | 'tutor' | 'copilot') => {
    if (onSwitchMode) onSwitchMode(mode);
    if (mode === 'youtube') onNewQuiz();
    setMobileMenuOpen(false);
  };

  const handleLibraryClick = () => {
    onOpenHistory();
    setMobileMenuOpen(false);
  };

  const userInitial = currentUser?.fullName
    ? currentUser.fullName[0].toUpperCase()
    : currentUser?.email
    ? currentUser.email[0].toUpperCase()
    : 'U';

  const displayName = currentUser?.fullName || currentUser?.email?.split('@')[0] || 'Account';
  const isAdmin = Boolean(currentUser?.isAdmin || isUserAdmin(currentUser?.email));

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <button
            type="button"
            onClick={() => handleNavClick('youtube')}
            className="flex items-center gap-2.5 text-left shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <img
              src="/icon.png"
              alt="Saberio AI"
              className="w-8 h-8 rounded-lg object-cover border border-[var(--border-default)] shrink-0"
            />
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[15px] tracking-tight text-[var(--text-primary)]">
                Saberio AI
              </span>
              {SUBSCRIPTION_ENABLED && isPro && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] rounded-md">
                  Pro
                </span>
              )}
            </div>
          </button>

          {/* Center: Clean segmented desktop navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = appMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}

            <span className="w-px h-5 bg-[var(--border-default)] mx-1.5" aria-hidden="true" />

            <button
              type="button"
              onClick={handleLibraryClick}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span>Library</span>
              {savedCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] font-medium tabular-nums bg-[var(--bg-subtle)] text-[var(--text-secondary)] rounded-md leading-none">
                  {savedCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right: Actions & Account */}
          <div className="flex items-center gap-2">
            {SUBSCRIPTION_ENABLED && !isPro && onOpenUpgradeModal && (
              <button
                type="button"
                onClick={onOpenUpgradeModal}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] hover:bg-[var(--accent-border)]/40 border border-[var(--accent-border)] rounded-lg transition-colors"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Upgrade</span>
              </button>
            )}

            {currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  aria-expanded={profileDropdownOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-sm font-medium transition-colors"
                >
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={displayName}
                      className="w-6 h-6 rounded-md object-cover shrink-0"
                      onError={e => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-md bg-[var(--accent)] text-white flex items-center justify-center font-semibold text-xs shrink-0">
                      {userInitial}
                    </span>
                  )}
                  <span className="hidden sm:inline text-xs text-[var(--text-primary)] max-w-[120px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)] hidden sm:inline" />
                </button>

                {profileDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl shadow-lg py-1 z-50 text-xs"
                  >
                    <div className="px-3.5 py-2.5 border-b border-[var(--border-default)]">
                      <p className="font-semibold text-[var(--text-primary)] truncate">
                        {currentUser.fullName || 'Student Account'}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                        {currentUser.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          if (onOpenAccountModal) onOpenAccountModal();
                          else onOpenAuthModal();
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-[var(--bg-subtle)] flex items-center gap-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium transition-colors"
                      >
                        <User className="w-4 h-4 text-[var(--text-muted)]" />
                        <span>Account &amp; usage</span>
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            onOpenApiKeyModal();
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-[var(--bg-subtle)] flex items-center gap-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium transition-colors"
                        >
                          <KeyRound className="w-4 h-4 text-[var(--text-muted)]" />
                          <span>Gemini API key</span>
                        </button>
                      )}
                    </div>

                    <div className="pt-1 border-t border-[var(--border-default)]">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onSignOut();
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-[var(--danger-soft)] flex items-center gap-2.5 text-[var(--danger)] font-medium transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-[var(--bg-surface)] border-l border-[var(--border-default)] p-5 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border-default)]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/icon.png"
                    alt="Saberio AI"
                    className="w-7 h-7 rounded-lg object-cover border border-[var(--border-default)]"
                  />
                  <span className="font-semibold text-sm text-[var(--text-primary)]">Saberio AI</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-subtle)]"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 space-y-1">
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                  const active = appMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleNavClick(id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={handleLibraryClick}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <FolderOpen className="w-4 h-4 shrink-0" />
                    <span>Study Library</span>
                  </span>
                  {savedCount > 0 && (
                    <span className="px-2 py-0.5 text-xs tabular-nums bg-[var(--bg-subtle)] text-[var(--text-secondary)] rounded-md">
                      {savedCount}
                    </span>
                  )}
                </button>

                {onOpenApkModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenApkModal();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--accent-text)] hover:bg-[var(--accent-soft)] transition-colors"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Android App</span>
                  </button>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-default)] space-y-2">
              {currentUser ? (
                <>
                  <div className="px-3 py-2 bg-[var(--bg-subtle)] rounded-lg">
                    <p className="font-semibold text-xs text-[var(--text-primary)] truncate">
                      {currentUser.fullName || 'Student'}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {currentUser.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (onOpenAccountModal) onOpenAccountModal();
                      else onOpenAuthModal();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <User className="w-4 h-4" />
                    <span>Account &amp; usage</span>
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenApiKeyModal();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>Gemini API key</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuthModal();
                  }}
                  className="w-full py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in / Register</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
