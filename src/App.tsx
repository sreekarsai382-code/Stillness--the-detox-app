import React, { useEffect, useState } from 'react';
import {
  Home,
  BookOpen,
  Shield,
  Wind,
  BarChart2,
  LayoutGrid,
  Play,
  Sun,
  Moon,
  Lock,
  Compass,
} from 'lucide-react';
import { App as CapacitorApp } from '@capacitor/app';
import { DetoxProvider, useDetox } from './context/DetoxContext';
import { DetoxToolId, ManagedApp, NavSection } from './types/detox';
import { HomeView } from './components/views/HomeView';
import { ResearchView } from './components/views/ResearchView';
import { BlockingAdminView } from './components/views/BlockingAdminView';
import { DetoxToolkitView } from './components/views/DetoxToolkitView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { AtlasView } from './components/views/AtlasView';
import { FocusSanctuaryModal } from './components/overlays/FocusSanctuaryModal';
import { InterceptSimulatorModal } from './components/overlays/InterceptSimulatorModal';
import { StrictLockModal } from './components/overlays/StrictLockModal';
import { LiveDemoBar } from './components/overlays/LiveDemoBar';
import { PWAInstallButton } from './components/pwa/PWAInstallButton';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseAuthProvider } from './context/FirebaseAuthContext';
import { GoogleAccountControl } from './components/auth/GoogleAccountControl';

const NAV_ITEMS: { id: NavSection; label: string; Icon: React.ElementType }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'research', label: 'Research', Icon: BookOpen },
  { id: 'blocking', label: 'Blocking Admin', Icon: Shield },
  { id: 'detox', label: 'Detox Toolkit', Icon: Wind },
  { id: 'analytics', label: 'Analytics & Sleep', Icon: BarChart2 },
  { id: 'atlas', label: '50-Screen Atlas', Icon: LayoutGrid },
];

const BREADCRUMBS: Record<NavSection, string> = {
  home: 'Home',
  research: 'Research Hub',
  blocking: 'Blocking Admin',
  detox: 'Detox Toolkit',
  analytics: 'Analytics & Sleep',
  atlas: '50-Screen Atlas',
};

function formatCountdown(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function WorkspaceShell() {
  const {
    state,
    toggleTheme,
    updateBedtime,
    isLockEnforced,
    strictLockRemainingSeconds,
    activeSchedulesNow,
    isDigitalSunsetActive,
    isNativeAndroidApp,
    requestUnlockModal,
    unlockModalOpen,
    closeUnlockModal,
    toast,
  } = useDetox();
  const initialParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const rawTool = initialParams?.get('tool');
  const initialTool: DetoxToolId =
    rawTool === 'delay' ||
    rawTool === 'breathing' ||
    rawTool === 'urge' ||
    rawTool === 'intention' ||
    rawTool === 'grayscale'
      ? rawTool
      : 'delay';
  const hasToolShortcut = rawTool !== null && rawTool === initialTool;
  const hasFocusShortcut = initialParams?.get('focus') === '1';

  const [section, setSection] = useState<NavSection>(hasToolShortcut ? 'detox' : 'home');
  const [activeTool, setActiveTool] = useState<DetoxToolId>(initialTool);
  const [focusOpen, setFocusOpen] = useState<boolean>(hasFocusShortcut);
  const [simApp, setSimApp] = useState<ManagedApp | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);

  useEffect(() => {
    if (hasToolShortcut || hasFocusShortcut) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [hasToolShortcut, hasFocusShortcut]);

  // Handle Android hardware/gesture Back navigation naturally inside APK
  useEffect(() => {
    if (!isNativeAndroidApp) return;
    const handle = CapacitorApp.addListener('backButton', () => {
      if (focusOpen) {
        setFocusOpen(false);
      } else if (simApp !== null) {
        setSimApp(null);
      } else if (unlockModalOpen) {
        closeUnlockModal();
      } else if (demoOpen) {
        setDemoOpen(false);
      } else if (section !== 'home') {
        setSection('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        void CapacitorApp.exitApp();
      }
    });
    return () => {
      void handle.then((h) => h.remove());
    };
  }, [isNativeAndroidApp, focusOpen, simApp, unlockModalOpen, closeUnlockModal, demoOpen, section]);

  const openTool = (tool: DetoxToolId) => {
    setActiveTool(tool);
    setSection('detox');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (next: NavSection) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const duskDim = isDigitalSunsetActive && state.bedtime.sunsetDimming !== false;
  const duskMono = isDigitalSunsetActive && Boolean(state.bedtime.sunsetMonochrome);

  return (
    <div
      className={`min-h-screen flex bg-[#F4F5F6] dark:bg-[#0B0F0E] text-[#111417] dark:text-[#F1F5F3] transition-[colors,filter] duration-500 ${
        duskMono ? 'grayscale-[75%]' : ''
      } ${duskDim ? 'brightness-[0.94] saturate-[0.9]' : ''}`}
    >
      {duskDim && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-40 bg-[#1F170E]/[0.05] mix-blend-multiply"
        />
      )}
      {/* Calm Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[240px] lg:shrink-0 border-r border-[#E2E5E8] dark:border-[#1E2725] bg-[#F9FAFA] dark:bg-[#0E1312] sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2.5 text-[18px] font-bold tracking-tight whitespace-nowrap cursor-pointer"
          >
            <img src="/icon.svg" alt="" className="w-6 h-6 rounded-md shrink-0" />
            <span>Stillness</span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`w-full h-10 px-3.5 rounded-xl flex items-center gap-3 text-[13.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE] font-semibold'
                    : 'text-[#555D66] dark:text-[#98A6A2] hover:bg-[#ECEEF0] dark:hover:bg-white/[0.04] hover:text-[#111417] dark:hover:text-white'
                }`}
              >
                <Icon className="w-[17px] h-[17px] stroke-[1.9] shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E2E5E8] dark:border-[#1E2725] space-y-2">
          {isLockEnforced && (
            <button
              type="button"
              onClick={requestUnlockModal}
              className="w-full h-9 px-3 rounded-xl bg-[#111417] dark:bg-[#182A24] text-white dark:text-[#89C2AE] text-[12px] font-semibold flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Strict lock</span>
              </span>
              <span className="font-mono text-[11px] tabular-nums shrink-0">
                {formatCountdown(strictLockRemainingSeconds)}
              </span>
            </button>
          )}
          <GoogleAccountControl variant="sidebar" />
          <PWAInstallButton variant="sidebar" />
          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            className={`w-full h-9 px-3 rounded-xl text-[12.5px] font-medium flex items-center gap-2.5 cursor-pointer transition-colors ${
              demoOpen
                ? 'bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE] font-semibold'
                : 'text-[#555D66] dark:text-[#98A6A2] hover:bg-[#ECEEF0] dark:hover:bg-white/[0.04]'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>Live demo</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full h-9 px-3 rounded-xl text-[12.5px] font-medium text-[#555D66] dark:text-[#98A6A2] hover:bg-[#ECEEF0] dark:hover:bg-white/[0.04] flex items-center gap-2.5 cursor-pointer"
          >
            {state.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 shrink-0" />
                <span>Light canvas</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 shrink-0" />
                <span>OLED dark mode</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Quiet Minimal Header */}
        <header className="sticky top-0 z-30 min-h-14 lg:h-16 pt-safe bg-[#F4F5F6]/90 dark:bg-[#0B0F0E]/90 backdrop-blur-md border-b border-[#E2E5E8] dark:border-[#1E2725] px-4 md:px-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[13.5px] min-w-0">
            <span className="lg:hidden font-bold tracking-tight text-[#111417] dark:text-white whitespace-nowrap">
              Stillness
            </span>
            <span className="lg:hidden text-[#C0C6CE] dark:text-[#2F3D39]">/</span>
            <span className="hidden lg:inline text-[#66707A] dark:text-[#7E8E89]">Stillness</span>
            <span className="hidden lg:inline text-[#C0C6CE] dark:text-[#2F3D39]">/</span>
            <span className="font-semibold text-[#111417] dark:text-[#F1F5F3] truncate">
              {BREADCRUMBS[section]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeSchedulesNow.length > 0 && (
              <button
                type="button"
                onClick={() => navigate('blocking')}
                className="hidden xl:inline-flex items-center h-8 px-3 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-white/70 dark:bg-[#131918] text-[12px] font-mono text-[#1E5E4B] dark:text-[#7EC0AA] whitespace-nowrap cursor-pointer"
              >
                Shield: {activeSchedulesNow[0].name}
              </button>
            )}
            {isDigitalSunsetActive && (
              <button
                type="button"
                onClick={() =>
                  state.bedtime.previewSunsetNow
                    ? updateBedtime({ previewSunsetNow: false })
                    : navigate('analytics')
                }
                className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-white/70 dark:bg-[#131918] text-[12px] font-mono text-[#555D66] dark:text-[#98A6A2] whitespace-nowrap cursor-pointer"
                title={state.bedtime.previewSunsetNow ? 'Exit dusk preview' : 'Digital sunset schedule active'}
              >
                <Moon className="w-3 h-3 text-[#1E5E4B] dark:text-[#7EC0AA]" />
                {state.bedtime.previewSunsetNow ? 'Exit dusk preview' : 'Dusk active'}
              </button>
            )}
            <GoogleAccountControl variant="header" />
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              aria-label="Start live demo"
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#555D66] dark:text-[#98A6A2] hover:bg-[#ECEEF0] dark:hover:bg-white/5 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light or OLED dark mode"
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#555D66] dark:text-[#98A6A2] hover:bg-[#ECEEF0] dark:hover:bg-white/5 cursor-pointer"
            >
              {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setFocusOpen(true)}
              className="h-10 px-4 rounded-xl bg-[#1E5E4B] hover:bg-[#154336] dark:bg-[#7EC0AA] dark:hover:bg-[#95CEBA] text-white dark:text-[#0B0F0E] text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Play className="w-3 h-3 fill-current" />
              Start Focus
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className={`flex-1 ${demoOpen ? 'pb-52 lg:pb-36' : 'pb-24 lg:pb-12'}`}>
          {section === 'home' && (
            <HomeView
              onNavigate={navigate}
              onOpenFocus={() => setFocusOpen(true)}
              onOpenTool={openTool}
              onSimulateApp={(app) => setSimApp(app)}
              onStartDemo={() => setDemoOpen(true)}
            />
          )}
          {section === 'research' && <ResearchView onNavigate={navigate} />}
          {section === 'blocking' && (
            <BlockingAdminView onSimulateApp={(app) => setSimApp(app)} />
          )}
          {section === 'detox' && (
            <DetoxToolkitView activeTool={activeTool} onSelectTool={setActiveTool} />
          )}
          {section === 'analytics' && <AnalyticsView />}
          {section === 'atlas' && <AtlasView />}
        </main>

        {/* Mobile Bottom Tab Bar (under 15% viewport height + Android gesture safe-area) */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 min-h-16 pb-safe bg-white/95 dark:bg-[#0E1312]/95 backdrop-blur-md border-t border-[#E2E5E8] dark:border-[#1E2725] grid grid-cols-6"
        >
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = section === id;
            const shortLabel =
              id === 'blocking'
                ? 'Block'
                : id === 'detox'
                ? 'Detox'
                : id === 'analytics'
                ? 'Stats'
                : id === 'atlas'
                ? 'Atlas'
                : label;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
                  active
                    ? 'text-[#1E5E4B] dark:text-[#7EC0AA]'
                    : 'text-[#7C8590] dark:text-[#7E8E89]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] stroke-[2]" />
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Global Overlays */}
      <LiveDemoBar
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        pausedByModal={focusOpen || simApp !== null || unlockModalOpen}
        onNavigate={navigate}
        onSelectTool={setActiveTool}
        onOpenFocus={() => setFocusOpen(true)}
        onSimulateApp={(app) => setSimApp(app)}
      />
      <FocusSanctuaryModal open={focusOpen} onClose={() => setFocusOpen(false)} />
      <InterceptSimulatorModal app={simApp} onClose={() => setSimApp(null)} />
      <StrictLockModal />
      <OfflineIndicator />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`animate-toast fixed ${
            demoOpen ? 'bottom-56 lg:bottom-32' : 'bottom-20 lg:bottom-6'
          } left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-[#111417] dark:bg-white text-white dark:text-[#111417] text-[13px] font-medium shadow-lg whitespace-nowrap`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseAuthProvider>
        <DetoxProvider>
          <WorkspaceShell />
        </DetoxProvider>
      </FirebaseAuthProvider>
    </ErrorBoundary>
  );
}
