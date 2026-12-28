import React, { useState } from 'react';
import { ArrowRight, Play, Wind, Clock, Waves, Moon, Shuffle, ImagePlus } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { DetoxToolId, ManagedApp, NavSection } from '../../types/detox';
import { useDetox } from '../../context/DetoxContext';
import { useCalmBackgrounds } from '../../hooks/useCalmBackgrounds';
import { ScenePickerModal } from '../overlays/ScenePickerModal';

interface HomeViewProps {
  onNavigate: (section: NavSection) => void;
  onOpenFocus: () => void;
  onOpenTool: (tool: DetoxToolId) => void;
  onSimulateApp: (app: ManagedApp) => void;
  onStartDemo: () => void;
}

export function HomeView({
  onNavigate,
  onOpenFocus,
  onOpenTool,
  onSimulateApp,
  onStartDemo,
}: HomeViewProps) {
  const { state, updateBedtime, isLockEnforced, notify } = useDetox();
  const backgrounds = useCalmBackgrounds();
  const [pickerOpen, setPickerOpen] = useState(false);
  const homeScene = backgrounds.getSceneFor('home');

  const totalUsedToday = state.apps.reduce((sum, a) => sum + a.usedTodayMinutes, 0);
  const shieldedCount = state.apps.filter((a) => a.shielded).length;
  const dismissedCount = state.intercepts.filter((i) => i.outcome === 'dismissed').length;
  const firstShielded = state.apps.find((a) => a.shielded) ?? state.apps[0];

  const goalProgress = Math.min(1, totalUsedToday / Math.max(1, state.dailyGoalMinutes));
  const usedHours = Math.floor(totalUsedToday / 60);
  const usedMins = totalUsedToday % 60;
  const goalHours = (state.dailyGoalMinutes / 60).toFixed(1).replace(/\.0$/, '');

  const size = 216;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const todayStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="max-w-[980px] mx-auto px-6 md:px-10">
      {/* Above-the-fold calm sanctuary — ONE single focal anchor with subtle atmospheric horizon */}
      <section className="relative overflow-hidden rounded-[2rem] mt-6 md:mt-8 min-h-[64vh] py-16 md:py-24 px-6 flex flex-col items-center justify-center text-center bg-[#0F1A1C] text-white border border-black/5 dark:border-white/10">
        <img
          src={homeScene.src}
          alt={homeScene.alt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C1719]/58 via-[#0C1719]/52 to-[#091214]/82" />

        {/* Quiet background shuffle & upload controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const picked = backgrounds.shuffleSurface('home');
              notify(`Scene changed to ${picked.label}`);
            }}
            title="Jumble background photo"
            aria-label="Jumble background photo"
            className="h-8 px-2.5 rounded-lg bg-black/28 hover:bg-black/50 backdrop-blur-sm border border-white/15 text-white/85 hover:text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Jumble</span>
          </button>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            title="Choose or upload background"
            aria-label="Choose or upload background"
            className="h-8 px-2.5 rounded-lg bg-black/28 hover:bg-black/50 backdrop-blur-sm border border-white/15 text-white/85 hover:text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Scene</span>
          </button>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <p className="font-mono text-[12px] text-white/80 tracking-wide">
            {todayStr}
            {isLockEnforced ? ' · Strict lock active' : ''}
          </p>

          <h1 className="text-[clamp(2.25rem,4.2vw,3.35rem)] font-bold tracking-tight leading-[1.1] text-white mt-4 max-w-xl">
            Room to breathe, away from the feed.
          </h1>

          <div className="relative my-11 md:my-13 flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth={stroke}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#89C2AE"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - goalProgress)}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-[38px] font-semibold tracking-tight tabular-nums leading-none text-white">
                {usedHours > 0 ? `${usedHours}h ${String(usedMins).padStart(2, '0')}m` : `${usedMins}m`}
              </span>
              <span className="text-[12.5px] text-white/75 mt-2.5 tabular-nums">
                of {goalHours}h daily goal
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button
              type="button"
              onClick={onOpenFocus}
              className="h-12 px-7 rounded-xl bg-white hover:bg-[#EDF3F0] text-[#111417] text-[14px] font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Start focus session
            </button>

            {firstShielded && (
              <button
                type="button"
                onClick={() => onSimulateApp(firstShielded)}
                className="h-12 px-5 text-[14px] font-medium text-white/85 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                Test {firstShielded.name} intercept
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Band 1: Quiet hairline status summary — wide spacing, no cramped boxes */}
      <section className="py-16 border-t border-[#E2E5E8] dark:border-[#1E2725]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          <div className="space-y-1.5">
            <p className="text-[13px] text-[#66707A] dark:text-[#98A6A2]">Active shield</p>
            <p className="font-mono text-[32px] font-semibold tabular-nums text-[#111417] dark:text-[#F1F5F3]">
              {shieldedCount} apps
            </p>
            <button
              type="button"
              onClick={() => onNavigate('blocking')}
              className="text-[13px] font-medium text-[#1E5E4B] dark:text-[#7EC0AA] hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer"
            >
              Manage rules <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <p className="text-[13px] text-[#66707A] dark:text-[#98A6A2]">Urges deflected</p>
            <p className="font-mono text-[32px] font-semibold tabular-nums text-[#111417] dark:text-[#F1F5F3]">
              {dismissedCount}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-[13px] font-medium text-[#1E5E4B] dark:text-[#7EC0AA] hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer"
            >
              See trends <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <p className="text-[13px] text-[#66707A] dark:text-[#98A6A2]">Quiet streak</p>
            <p className="font-mono text-[32px] font-semibold tabular-nums text-[#111417] dark:text-[#F1F5F3]">
              {state.streakDays} days
            </p>
            <p className="text-[13px] text-[#66707A] dark:text-[#98A6A2] pt-1 tabular-nums">
              {state.graceDaysRemaining} grace days remaining
            </p>
          </div>
        </div>
      </section>

      {/* Band 2: Three unhurried detox rituals */}
      <section className="py-16 md:py-20 border-t border-[#E2E5E8] dark:border-[#1E2725] space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-lg">
            <h2 className="text-[26px] font-bold tracking-tight text-[#111417] dark:text-[#F1F5F3]">
              Pause the loop gently
            </h2>
            <p className="text-[15px] text-[#555D66] dark:text-[#98A6A2] mt-2 leading-relaxed">
              Take a moment with one simple exercise whenever you feel pulled toward a feed.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('detox')}
            className="text-[13.5px] font-semibold text-[#111417] dark:text-[#F1F5F3] hover:text-[#1E5E4B] dark:hover:text-[#7EC0AA] whitespace-nowrap shrink-0 cursor-pointer"
          >
            All detox tools →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {([
            {
              id: 'delay' as const,
              icon: Clock,
              title: 'Opening delay',
              body: `Wait ${state.friction.baseWaitSeconds}s before opening a habit app so autopilot fades.`,
              image: ASSETS.calmLake,
              alt: 'Calm misty alpine lake',
            },
            {
              id: 'breathing' as const,
              icon: Wind,
              title: 'Breathing ritual',
              body: 'Synchronized 3 to 5 cycle pacing with a calm rest screen to lower impulse tension.',
              image: ASSETS.bambooMist,
              alt: 'Misty green bamboo grove',
            },
            {
              id: 'urge' as const,
              icon: Waves,
              title: '90-second urge wave',
              body: 'Watch a craving crest and settle without reaching for your phone.',
              image: ASSETS.rainWindow,
              alt: 'Raindrops on quiet glass window',
            },
          ]).map(({ id, icon: Icon, title, body, image, alt }) => (
            <button
              key={id}
              type="button"
              onClick={() => onOpenTool(id)}
              className="group text-left bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl overflow-hidden hover:border-[#1E5E4B]/50 dark:hover:border-[#7EC0AA]/50 transition-colors cursor-pointer flex flex-col"
            >
              <div className="relative h-36 w-full bg-[#16201E] overflow-hidden">
                <img
                  src={image}
                  alt={alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-5 w-8 h-8 rounded-full bg-white/90 text-[#1E5E4B] flex items-center justify-center shadow-sm">
                  <Icon className="w-4 h-4 stroke-[1.9]" />
                </div>
              </div>
              <div className="p-6 flex-1">
                <h3 className="text-[17px] font-semibold text-[#111417] dark:text-[#F1F5F3] group-hover:text-[#1E5E4B] dark:group-hover:text-[#7EC0AA] transition-colors">
                  {title}
                </h3>
                <p className="text-[14px] text-[#555D66] dark:text-[#98A6A2] mt-2 leading-relaxed">
                  {body}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Band 3: Tonight's digital sunset + Research invitation */}
      <section className="py-16 md:py-20 border-t border-[#E2E5E8] dark:border-[#1E2725]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-stretch">
          <div className="rounded-3xl overflow-hidden bg-[#10181A] min-h-[260px]">
            <img
              src={ASSETS.eveningDusk}
              alt="Still ocean water at dusk"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between py-2 space-y-6">
            <div>
              <p className="font-mono text-[12px] text-[#1E5E4B] dark:text-[#7EC0AA] flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5" />
                Digital sunset · {state.bedtime.sunsetStart}
              </p>
              <h2 className="text-[26px] font-bold tracking-tight text-[#111417] dark:text-[#F1F5F3] mt-3">
                Rest comes easier without bright feeds in bed.
              </h2>
              <p className="text-[15px] text-[#555D66] dark:text-[#98A6A2] mt-3 leading-relaxed">
                At {state.bedtime.sunsetStart}, grayscale fades in {state.bedtime.grayscaleLeadMinutes} minutes prior and social apps stay quiet until {state.bedtime.morningRelease}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => updateBedtime({ enabled: !state.bedtime.enabled })}
                className={`h-11 px-5 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer ${
                  state.bedtime.enabled
                    ? 'bg-[#111417] dark:bg-white text-white dark:text-[#111417]'
                    : 'bg-[#E8EBEE] dark:bg-[#1E2725] text-[#111417] dark:text-[#F1F5F3]'
                }`}
              >
                {state.bedtime.enabled ? 'Sunset enabled' : 'Enable sunset'}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateBedtime({ previewSunsetNow: !state.bedtime.previewSunsetNow })
                }
                className="h-11 px-4 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] text-[13px] font-medium text-[#111417] dark:text-[#F1F5F3] hover:border-[#1E5E4B] dark:hover:border-[#7EC0AA] transition-colors cursor-pointer"
              >
                {state.bedtime.previewSunsetNow ? 'Exit dusk preview' : 'Preview dusk filter'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('research')}
                className="text-[13.5px] font-medium text-[#555D66] dark:text-[#98A6A2] hover:text-[#111417] dark:hover:text-white cursor-pointer"
              >
                Read app research →
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="pb-16 text-center text-[13px] text-[#7C8590] dark:text-[#7E8E89]">
        Pattern study built from Opal, one sec, ScreenZen, Jomo, Freedom, Forest & Clearspace ·{' '}
        <button
          type="button"
          onClick={onStartDemo}
          className="text-[#1E5E4B] dark:text-[#7EC0AA] font-medium hover:underline cursor-pointer"
        >
          Take a 60s live tour
        </button>
        {' · '}
        <button
          type="button"
          onClick={() => onNavigate('atlas')}
          className="text-[#111417] dark:text-[#E5ECE9] font-medium hover:underline cursor-pointer"
        >
          Browse 50-screen atlas
        </button>
      </div>

      <ScenePickerModal
        open={pickerOpen}
        surfaceLabel="Home sanctuary"
        surfaceId="home"
        activeSceneId={homeScene.id}
        scenes={backgrounds.allScenes}
        onClose={() => setPickerOpen(false)}
        onSelect={(sceneId) => {
          backgrounds.selectScene('home', sceneId);
          notify('Home background updated');
        }}
        onShuffle={() => {
          const picked = backgrounds.shuffleSurface('home');
          notify(`Scene changed to ${picked.label}`);
        }}
        onApplyToAll={(sceneId) => {
          backgrounds.applyToAll(sceneId);
          notify('Applied backdrop to all scenes');
        }}
        onReset={() => {
          backgrounds.resetSurface('home');
          notify('Restored default scene');
        }}
        onUpload={async (file) => {
          const res = await backgrounds.uploadCustomScene(file, 'home');
          if (res.ok) notify(`Added "${res.scene.label}"`);
          return res;
        }}
        onRemoveCustom={(id) => {
          backgrounds.removeCustomScene(id);
          notify('Custom photo removed');
        }}
      />
    </div>
  );
}
