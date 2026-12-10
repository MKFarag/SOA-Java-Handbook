import React, { useRef, useState, useEffect } from 'react';
import {
  Search,
  Cloud,
  Check,
  AlertCircle,
  Loader2,
  Menu,
  PanelLeftClose,
  PanelLeft,
  Sun,
  Moon,
  ClipboardList,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';
import { Logo } from './Logo';
import { PersonalUtilitiesMenu } from './PersonalUtilitiesMenu';
import type { StudentProfile, PartType } from '../types';
import { MAIN_SECTIONS } from '../data/topics';

export type SyncVisualState = 'idle' | 'syncing' | 'success' | 'error';

interface HeaderProps {
  selectedPart: PartType;
  onSelectPart: (part: PartType) => void;
  isSidebarCollapsed: boolean;
  onToggleDesktopSidebar: () => void;
  onToggleMobileSidebar: () => void;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
  onOpenProgress: () => void;
  onOpenKnowledgeBase?: () => void;
  onOpenTasks: () => void;
  isTasksActive?: boolean;
  knowledgeNotesCount?: number;
  onOpenCertificate: () => void;
  onGoHome: () => void;
  onOpenSync: () => void;
  onOpenBroadcasts: () => void;
  onOpenAdmin: () => void;
  onOpenCapstone: () => void;
  savedCount: number;
  completedCount: number;
  totalTopics: number;
  isDark: boolean;
  onToggleTheme: () => void;
  fontScale: number;
  onChangeFontScale: (delta: number) => void;
  onResetFontScale: () => void;
  currentStudent: StudentProfile | null;
  unreadBroadcastsCount: number;
  isCertificateUnlocked: boolean;
  syncStatus: SyncVisualState;
  onLogoutStudent?: () => void;
}


export const Header: React.FC<HeaderProps> = ({
  selectedPart,
  onSelectPart,
  isSidebarCollapsed,
  onToggleDesktopSidebar,
  onToggleMobileSidebar,
  onOpenSearch,
  onOpenSaved,
  onOpenProgress,
  onOpenKnowledgeBase,
  onOpenTasks,
  isTasksActive = false,
  knowledgeNotesCount = 0,
  onOpenCertificate,
  onGoHome,
  onOpenSync,
  onOpenBroadcasts,
  onOpenAdmin,
  onOpenCapstone,
  savedCount,
  completedCount,
  totalTopics,
  isDark,
  onToggleTheme,
  fontScale,
  onChangeFontScale,
  onResetFontScale,
  currentStudent,
  unreadBroadcastsCount,
  isCertificateUnlocked,
  syncStatus,
  onLogoutStudent
}) => {
  // Hidden 5-tap counter on logo to open secret Admin Dashboard
  const logoTapsRef = useRef(0);
  const resetTapsTimerRef = useRef<number | null>(null);
  const [isZoomPopoverOpen, setIsZoomPopoverOpen] = useState(false);
  const zoomPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isZoomPopoverOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (zoomPopoverRef.current && !zoomPopoverRef.current.contains(e.target as Node)) {
        setIsZoomPopoverOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsZoomPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isZoomPopoverOpen]);

  const handleLogoClick = () => {
    logoTapsRef.current += 1;
    if (resetTapsTimerRef.current) window.clearTimeout(resetTapsTimerRef.current);

    if (logoTapsRef.current >= 5) {
      logoTapsRef.current = 0;
      onOpenAdmin();
      return;
    }

    resetTapsTimerRef.current = window.setTimeout(() => {
      logoTapsRef.current = 0;
    }, 2500);

    onGoHome();
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-[#141416]/95 backdrop-blur-md transition-colors shadow-xs">
      
      {/* Top Primary Bar */}
      <div className="w-full px-2.5 sm:px-4 xl:px-6 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-2.5 xl:gap-4">
        
        {/* Left Section: Controls + Brand */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink">
          {/* Mobile Navigation Drawer Trigger */}
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-1.5 sm:p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
            title="Toggle topics drawer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop Sidebar Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleDesktopSidebar}
            className="hidden lg:flex p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar for wider reading"}
          >
            {isSidebarCollapsed ? (
              <PanelLeft className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          {/* New Modern Vector Logo */}
          <div className="group cursor-pointer min-w-0">
            <Logo
              variant="desktop"
              onClick={handleLogoClick}
              className="group-hover:opacity-90 transition-opacity"
            />
          </div>
        </div>

        {/* Center: Main Section Navigation (Desktop) */}
        <nav 
          aria-label="Main Section Tabs" 
          className="hidden lg:flex items-center p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-zinc-700/60 min-w-0 overflow-x-auto no-scrollbar"
        >
          {MAIN_SECTIONS.map((sec) => {
            const isSelected = !isTasksActive && selectedPart === sec.part;
            return (
              <button
                key={sec.part}
                type="button"
                onClick={() => onSelectPart(sec.part)}
                className={`px-1.5 xl:px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-semibold shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/40'
                }`}
              >
                <span className="hidden xl:inline">{sec.label}</span>
                <span className="xl:hidden">{sec.shortLabel}</span>
              </button>
            );
          })}

          <span
            aria-hidden="true"
            className="h-4 w-px bg-zinc-300 dark:bg-zinc-600/80 mx-1 shrink-0"
          />

          <button
            type="button"
            onClick={onOpenTasks}
            aria-current={isTasksActive ? 'page' : undefined}
            title="Open Task Log"
            data-nav-tasks="desktop"
            className={`px-2 xl:px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border ${
              isTasksActive
                ? 'bg-teal-600 dark:bg-teal-400 text-white dark:text-zinc-950 border-teal-600 dark:border-teal-400 font-bold shadow-xs'
                : 'border-teal-500/30 bg-teal-500/10 dark:bg-teal-400/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20 dark:hover:bg-teal-400/20 font-semibold'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Tasks</span>
          </button>
        </nav>

        {/* Right Section: Global Search, Font Zoom, Cloud Sync, Appearance, Profile */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          
          {/* Global Search Button (Modern Command Palette Trigger) */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="group relative flex items-center justify-start gap-2 px-1.5 min-[420px]:px-3 py-1 rounded-xl border border-sky-500/35 dark:border-sky-400/30 bg-gradient-to-r from-sky-500/[0.08] via-blue-500/[0.06] to-indigo-500/[0.08] dark:from-sky-500/15 dark:via-blue-500/10 dark:to-indigo-500/15 hover:border-sky-500/70 dark:hover:border-sky-400/70 hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.45)] text-zinc-700 dark:text-zinc-100 text-xs transition-all cursor-pointer shrink-0 sm:min-w-[140px] lg:min-w-[145px] xl:min-w-[175px]"
            title="Search documentation"
            aria-label="Search documentation"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 sm:w-5 sm:h-5 rounded-lg bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <Search className="w-3.5 h-3.5" />
              </span>
              <span className="hidden min-[420px]:inline text-xs font-medium text-zinc-700 dark:text-zinc-200 truncate">
                Search docs...
              </span>
            </div>
          </button>

          {/* Reading Font Zoom Trigger & Popover */}
          <div className="relative hidden min-[400px]:flex shrink-0" ref={zoomPopoverRef}>
            <button
              type="button"
              onClick={() => setIsZoomPopoverOpen(prev => !prev)}
              aria-expanded={isZoomPopoverOpen}
              aria-label="Adjust reading font size"
              title={`Reading font size: ${fontScale}%`}
              className={`relative px-2 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border flex items-center gap-1 ${
                isZoomPopoverOpen || fontScale !== 100
                  ? 'bg-sky-500/10 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/35'
                  : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700/80 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <span className="font-sans tracking-tight">Aa</span>
              {fontScale !== 100 && (
                <span className="hidden md:inline font-mono text-[10px]">{fontScale}%</span>
              )}
            </button>

            {isZoomPopoverOpen && (
              <div
                role="region"
                aria-label="Font size controls"
                className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-white dark:bg-[#1e1e22] border border-zinc-200 dark:border-zinc-800 shadow-2xl p-2.5 z-50 space-y-2 text-left"
              >
                <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 px-1">
                  <span className="font-semibold">Reading Size</span>
                  <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{fontScale}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeFontScale(-10)}
                    disabled={fontScale <= 80}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer transition-colors"
                    title="Decrease reading size"
                    aria-label="Decrease font size"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                    <span>A-</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onResetFontScale()}
                    disabled={fontScale === 100}
                    className="py-1.5 px-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs font-mono disabled:opacity-40 cursor-pointer transition-colors"
                    title="Reset to 100%"
                    aria-label="Reset font size to 100%"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeFontScale(10)}
                    disabled={fontScale >= 150}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer transition-colors"
                    title="Increase reading size"
                    aria-label="Increase font size"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>A+</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Technical Google Drive Quick Access */}
          <a
            href="https://drive.google.com/drive/folders/1RPwlFL4PVLLf4VqQMs8tiE-Hi6QmD4d1"
            target="_blank"
            rel="noopener noreferrer"
            data-header-drive-link="true"
            title="Open Technical Google Drive"
            aria-label="Open Technical Google Drive"
            className="p-1.5 sm:p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 hover:bg-zinc-200/70 dark:hover:bg-zinc-700/80 transition-all cursor-pointer shrink-0 flex items-center justify-center"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 87.3 78" aria-hidden="true">
              <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da" />
              <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0-1.2 4.5h27.5z" fill="#00ac47" />
              <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335" />
              <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d" />
              <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc" />
              <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00" />
            </svg>
          </a>

          {/* Cloud Sync Status Indicator */}
          <button
            type="button"
            onClick={onOpenSync}
            className={`relative p-1.5 sm:p-2 rounded-xl transition-all cursor-pointer border ${
              syncStatus === 'success'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                : syncStatus === 'syncing'
                ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30'
                : syncStatus === 'error'
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700/80 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
            title={
              syncStatus === 'success'
                ? 'Cloud Sync: Synchronized'
                : syncStatus === 'syncing'
                ? 'Cloud Sync: Synchronizing...'
                : syncStatus === 'error'
                ? 'Cloud Sync: Failed (click to inspect)'
                : 'Cloud Sync: Idle (click to configure)'
            }
          >
            {syncStatus === 'syncing' ? (
              <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
            ) : syncStatus === 'success' ? (
              <div className="relative">
                <Cloud className="w-4 h-4 text-emerald-500" />
                <Check className="w-2.5 h-2.5 text-emerald-500 absolute -bottom-1 -right-1 font-bold" />
              </div>
            ) : syncStatus === 'error' ? (
              <div className="relative">
                <Cloud className="w-4 h-4 text-rose-500" />
                <AlertCircle className="w-2.5 h-2.5 text-rose-500 absolute -bottom-1 -right-1 font-bold" />
              </div>
            ) : (
              <Cloud className="w-4 h-4 text-zinc-400" />
            )}
          </button>

          {/* Theme Switcher Button */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-1.5 sm:p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700/80"
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            aria-label="Toggle theme"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-zinc-600" />
            )}
          </button>

          {/* Personal Utilities Menu Dropdown */}
          <PersonalUtilitiesMenu
            currentStudent={currentStudent}
            savedCount={savedCount}
            completedCount={completedCount}
            totalTopics={totalTopics}
            isCertificateUnlocked={isCertificateUnlocked}
            unreadBroadcastsCount={unreadBroadcastsCount}
            fontScale={fontScale}
            onChangeFontScale={onChangeFontScale}
            onResetFontScale={onResetFontScale}
            isDark={isDark}
            onToggleTheme={onToggleTheme}
            onOpenSaved={onOpenSaved}
            onOpenProgress={onOpenProgress}
            onOpenKnowledgeBase={onOpenKnowledgeBase}
            knowledgeNotesCount={knowledgeNotesCount}
            onOpenCertificate={onOpenCertificate}
            onOpenBroadcasts={onOpenBroadcasts}
            onOpenSync={onOpenSync}
            onOpenCapstone={onOpenCapstone}
            onLogoutStudent={onLogoutStudent}
          />

        </div>
      </div>

      {/* Mobile & Tablet Horizontal Section Tabs Strip (Visible below lg breakpoint) */}
      <div className="lg:hidden flex items-center px-3 py-1.5 border-t border-zinc-200/60 dark:border-zinc-800/60 overflow-x-auto no-scrollbar gap-1.5 bg-zinc-50/50 dark:bg-[#18181b]/50">
        <button
          type="button"
          onClick={onOpenTasks}
          aria-current={isTasksActive ? 'page' : undefined}
          title="Open Task Log"
          data-nav-tasks="mobile-strip"
          className={`px-3 py-1 rounded-lg text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer inline-flex items-center gap-1.5 border ${
            isTasksActive
              ? 'bg-teal-600 dark:bg-teal-400 text-white dark:text-zinc-950 border-teal-600 dark:border-teal-400 font-bold shadow-xs'
              : 'border-teal-500/30 bg-teal-500/10 dark:bg-teal-400/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20 dark:hover:bg-teal-400/20 font-semibold'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Tasks</span>
        </button>

        <span
          aria-hidden="true"
          className="h-4 w-px bg-zinc-300 dark:bg-zinc-700 shrink-0"
        />

        {MAIN_SECTIONS.map((sec) => {
          const isSelected = !isTasksActive && selectedPart === sec.part;
          return (
            <button
              key={sec.part}
              type="button"
              onClick={() => onSelectPart(sec.part)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-semibold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50'
              }`}
            >
              {sec.shortLabel}
            </button>
          );
        })}
      </div>

    </header>
  );
};
