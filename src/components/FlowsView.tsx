import React from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { FLOWS, ScreenSpec } from '../data/screens';
import { PhoneFrame } from './PhoneFrame';

interface FlowsViewProps {
  screens: ScreenSpec[];
  savedIds: number[];
  onSelect: (screen: ScreenSpec) => void;
  onToggleSave: (id: number) => void;
}

export function FlowsView({ screens, savedIds, onSelect, onToggleSave }: FlowsViewProps) {
  return (
    <div className="space-y-12">
      {FLOWS.map((flow) => {
        const flowScreens = screens.filter((s) => s.flow === flow.id);
        return (
          <section key={flow.id} className="border-t border-[#E2E5E8] dark:border-[#1E2725] pt-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div className="max-w-2xl">
                <p className="text-[12px] font-mono text-[#1E5E4B] dark:text-[#7EC0AA] tabular-nums">
                  {flow.index}. Screens {flow.range}
                </p>
                <h2 className="text-[24px] font-bold tracking-tight text-[#111417] dark:text-[#F1F5F3] mt-1">
                  {flow.title}
                </h2>
                <p className="text-[14px] text-[#555D66] dark:text-[#98A6A2] mt-1.5 leading-relaxed">
                  {flow.description}
                </p>
              </div>
              <p className="text-[12px] text-[#7C8590] dark:text-[#7E8E89] font-mono tabular-nums whitespace-nowrap shrink-0">
                {flowScreens.length} screens in flow
              </p>
            </div>

            <div className="flow-scroll flex items-start gap-4 overflow-x-auto pb-4">
              {flowScreens.map((screen, idx) => {
                const isSaved = savedIds.includes(screen.id);
                return (
                  <React.Fragment key={screen.id}>
                    <article className="w-[188px] shrink-0 group">
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect screen ${screen.code} ${screen.title}`}
                        onClick={() => onSelect(screen)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelect(screen);
                          }
                        }}
                        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5E4B] rounded-[22px] transition-transform duration-200 group-hover:-translate-y-1 cursor-pointer"
                      >
                        <PhoneFrame screenId={screen.id} />
                      </div>
                      <div className="flex items-start justify-between gap-2 mt-2.5 px-0.5">
                        <div className="min-w-0">
                          <p className="text-[11px] font-mono text-[#7C8590] dark:text-[#7E8E89] tabular-nums">
                            {screen.code} · {screen.pattern}
                          </p>
                          <h3 className="text-[13px] font-semibold text-[#111417] dark:text-[#F1F5F3] truncate mt-0.5">
                            {screen.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleSave(screen.id)}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark screen'}
                          className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                            isSaved
                              ? 'text-[#1E5E4B] dark:text-[#7EC0AA] bg-[#E8F1ED] dark:bg-[#182A24]'
                              : 'text-[#8A919C] hover:text-[#111417] dark:hover:text-white hover:bg-[#ECEEF0] dark:hover:bg-white/5'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </article>

                    {idx < flowScreens.length - 1 && (
                      <div className="flex items-center justify-center self-center h-[280px] text-[#C0C6CE] dark:text-[#2F3D39] shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
