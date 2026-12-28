import React, { useState } from 'react';
import { ArrowRight, Check, BookOpen } from 'lucide-react';
import { APP_TEARDOWNS, OS_COMPARISON, AppTeardown } from '../../data/research';
import { ASSETS } from '../../data/screens';
import { useDetox } from '../../context/DetoxContext';
import { NavSection } from '../../types/detox';

export function ResearchView({ onNavigate }: { onNavigate: (section: NavSection) => void }) {
  const { applyTeardownPreset, state } = useDetox();
  const [selectedId, setSelectedId] = useState<string>(APP_TEARDOWNS[0].id);

  const selected = APP_TEARDOWNS.find((a) => a.id === selectedId) ?? APP_TEARDOWNS[0];

  const handleApply = (app: AppTeardown) => {
    const ok = applyTeardownPreset(app);
    if (ok) onNavigate('blocking');
  };

  return (
    <div className="max-w-[1120px] mx-auto px-6 md:px-10 py-10 md:py-14 space-y-16">
      {/* Intro */}
      <section className="max-w-2xl space-y-3">
        <p className="font-mono text-[12px] text-[#1E5E4B] dark:text-[#7EC0AA]">
          Research Teardown · 7 Published Apps
        </p>
        <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold tracking-tight leading-[1.1]">
          How legitimate detox apps break brainrot loops.
        </h1>
        <p className="text-[15.5px] text-[#555D66] dark:text-[#98A6A2] leading-relaxed">
          Each mechanism below is studied from real iOS and Android digital wellbeing apps. Pick any teardown to inspect its behavioral technique and apply its rule preset directly to your Blocking Admin console.
        </p>
      </section>

      {/* Highlighted peer-reviewed study strip */}
      <section className="relative overflow-hidden rounded-3xl bg-[#111815] text-white border border-black/10 dark:border-white/10 p-8 md:p-11">
        <img
          src={ASSETS.meadowGolden}
          alt="Soft golden dawn meadow mist"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1814]/86 via-[#0E1814]/76 to-[#0E1814]/82" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
          <div className="space-y-2.5">
            <p className="font-mono text-[12px] text-[#9DD4C2] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              Peer-reviewed field study · PNAS
            </p>
            <h2 className="text-[24px] font-bold tracking-tight text-white">
              A 6-second breathing delay cuts target social app usage by 57%.
            </h2>
            <p className="text-[14.5px] text-white/80 leading-relaxed">
              Over six weeks studying <strong className="text-white font-semibold">one sec</strong>, researchers observed two reinforcing effects: users immediately dismissed the app instead of entering, and over time stopped reaching for the icon automatically.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-6 border-t lg:border-t-0 lg:border-l border-white/20 pt-6 lg:pt-0 lg:pl-8">
            <div>
              <p className="font-mono text-[30px] font-bold text-[#9DD4C2] tabular-nums">57%</p>
              <p className="text-[12px] text-white/75 mt-1">Lower usage</p>
            </div>
            <div>
              <p className="font-mono text-[30px] font-bold text-white tabular-nums">36%</p>
              <p className="text-[12px] text-white/75 mt-1">Closed right away</p>
            </div>
            <div>
              <p className="font-mono text-[30px] font-bold text-white tabular-nums">37%</p>
              <p className="text-[12px] text-white/75 mt-1">Fewer attempts</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive App Teardown Explorer */}
      <section className="space-y-8">
        <div className="flow-scroll flex items-center gap-2 overflow-x-auto pb-1">
          {APP_TEARDOWNS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => setSelectedId(app.id)}
              className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedId === app.id
                  ? 'bg-[#111417] dark:bg-white text-white dark:text-[#111417]'
                  : 'bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] text-[#555D66] dark:text-[#98A6A2] hover:text-[#111417] dark:hover:text-white'
              }`}
            >
              {app.name}
            </button>
          ))}
        </div>

        <article className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-8 md:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b border-[#ECEEF0] dark:border-[#232D2B] pb-7">
            <div className="max-w-2xl">
              <p className="text-[12.5px] text-[#66707A] dark:text-[#98A6A2]">
                {selected.platforms} · {selected.coreApproach} · Anti-bypass: {selected.antiBypassLevel}
              </p>
              <h2 className="text-[30px] font-bold tracking-tight mt-2">{selected.name}</h2>
              <p className="text-[16px] text-[#454D57] dark:text-[#C5D0CC] mt-2 leading-relaxed">
                {selected.tagline}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleApply(selected)}
              className="h-11 px-5 rounded-xl bg-[#1E5E4B] hover:bg-[#154336] dark:bg-[#7EC0AA] dark:hover:bg-[#95CEBA] text-white dark:text-[#0B0F0E] text-[13px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Apply preset to rules
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <h3 className="text-[13px] font-semibold text-[#66707A] dark:text-[#98A6A2]">
                How it detoxifies scrolling
              </h3>
              <ul className="space-y-3.5">
                {selected.howItDetoxifies.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[14.5px] leading-relaxed">
                    <Check className="w-4 h-4 text-[#1E5E4B] dark:text-[#7EC0AA] shrink-0 mt-1 stroke-[2.5]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-[13px] font-semibold text-[#66707A] dark:text-[#98A6A2]">
                  Blocking engine
                </h3>
                <p className="text-[14.5px] mt-1.5">{selected.blockingEngine}</p>
              </div>
              <div>
                <h3 className="text-[13px] font-semibold text-[#66707A] dark:text-[#98A6A2]">
                  Key insight
                </h3>
                <p className="text-[14.5px] text-[#454D57] dark:text-[#C5D0CC] mt-1.5 leading-relaxed">
                  {selected.evidenceOrNote}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#ECEEF0] dark:border-[#232D2B]">
                <div>
                  <p className="text-[12px] text-[#66707A] dark:text-[#98A6A2]">Best for</p>
                  <p className="text-[13.5px] mt-1 leading-relaxed">{selected.bestFor}</p>
                </div>
                <div>
                  <p className="text-[12px] text-[#66707A] dark:text-[#98A6A2]">Known limitation</p>
                  <p className="text-[13.5px] text-[#555D66] dark:text-[#98A6A2] mt-1 leading-relaxed">
                    {selected.limitation}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#ECEEF0] dark:border-[#232D2B] flex flex-wrap items-center gap-x-8 gap-y-2 text-[12.5px] font-mono text-[#555D66] dark:text-[#98A6A2] tabular-nums">
            <span>Wait: {selected.preset.baseWaitSeconds}s</span>
            <span>+{selected.preset.incrementPerOpenSeconds}s / open</span>
            <span>Cooldown: {selected.preset.cooldownMinutes}m</span>
            <span>Max visit: {selected.preset.maxMinutesPerOpen}m</span>
            <span>
              {state.friction.activePresetName === selected.preset.label ? 'Currently active preset' : 'Ready to apply'}
            </span>
          </div>
        </article>
      </section>

      {/* Side-by-side matrix */}
      <section className="space-y-6">
        <div>
          <h2 className="text-[24px] font-bold tracking-tight">Quick comparison across all 7 apps</h2>
          <p className="text-[14px] text-[#555D66] dark:text-[#98A6A2] mt-1">
            Compare strictness, platforms, and primary psychological strategy.
          </p>
        </div>

        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E5E8] dark:border-[#232D2B] text-[12px] text-[#66707A] dark:text-[#98A6A2]">
                <th className="py-4 px-6 font-medium">App</th>
                <th className="py-4 px-4 font-medium">Primary Approach</th>
                <th className="py-4 px-4 font-medium">Anti-Bypass</th>
                <th className="py-4 px-4 font-medium">Platforms</th>
                <th className="py-4 px-6 font-medium text-right">Preset</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF0] dark:divide-[#1E2725] text-[13.5px]">
              {APP_TEARDOWNS.map((app) => (
                <tr key={app.id} className="hover:bg-[#FAFBFB] dark:hover:bg-white/[0.02]">
                  <td className="py-4 px-6 font-semibold">{app.name}</td>
                  <td className="py-4 px-4 text-[#454D57] dark:text-[#C5D0CC]">{app.coreApproach}</td>
                  <td className="py-4 px-4 font-mono text-[12px] text-[#1E5E4B] dark:text-[#7EC0AA]">
                    {app.antiBypassLevel}
                  </td>
                  <td className="py-4 px-4 text-[#66707A] dark:text-[#98A6A2]">{app.platforms}</td>
                  <td className="py-4 px-6 text-right">
                    <button
                      type="button"
                      onClick={() => handleApply(app)}
                      className="text-[12.5px] font-semibold text-[#111417] dark:text-[#F1F5F3] hover:text-[#1E5E4B] dark:hover:text-[#7EC0AA] cursor-pointer whitespace-nowrap"
                    >
                      Apply →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* OS Blocking Architecture Comparison */}
      <section className="space-y-6 pb-8">
        <div className="max-w-2xl">
          <h2 className="text-[24px] font-bold tracking-tight">
            How real OS app blocking works under the hood
          </h2>
          <p className="text-[14.5px] text-[#555D66] dark:text-[#98A6A2] mt-1.5 leading-relaxed">
            iOS and Android solve self-control enforcement with fundamentally different system APIs and anti-uninstall limits.
          </p>
        </div>

        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E5E8] dark:border-[#232D2B] text-[12px] text-[#66707A] dark:text-[#98A6A2]">
                <th className="py-4 px-6 font-medium w-[24%]">Dimension</th>
                <th className="py-4 px-6 font-medium w-[38%]">iOS (Screen Time API)</th>
                <th className="py-4 px-6 font-medium w-[38%]">Android (Accessibility & Admin)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF0] dark:divide-[#1E2725] text-[13.5px]">
              {OS_COMPARISON.map((row) => (
                <tr key={row.dimension}>
                  <td className="py-4 px-6 font-semibold align-top">{row.dimension}</td>
                  <td className="py-4 px-6 text-[#454D57] dark:text-[#C5D0CC] leading-relaxed align-top">
                    {row.ios}
                  </td>
                  <td className="py-4 px-6 text-[#454D57] dark:text-[#C5D0CC] leading-relaxed align-top">
                    {row.android}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
