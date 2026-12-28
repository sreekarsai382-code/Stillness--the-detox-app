import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Bookmark, Copy, Check } from 'lucide-react';
import { FLOW_MAP, ScreenSpec } from '../data/screens';
import { SCREEN_REAL_SOURCES } from '../data/research';
import { PhoneFrame } from './PhoneFrame';

interface ScreenInspectorModalProps {
  screen: ScreenSpec | null;
  total: number;
  isSaved: boolean;
  note: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleSave: (id: number) => void;
  onSaveNote: (id: number, note: string) => void;
}

export function ScreenInspectorModal({
  screen,
  total,
  isSaved,
  note,
  onClose,
  onPrev,
  onNext,
  onToggleSave,
  onSaveNote,
}: ScreenInspectorModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!screen) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target?.tagName === 'TEXTAREA' || target?.tagName === 'INPUT';
      if (e.key === 'Escape') onClose();
      if (!isInput && e.key === 'ArrowLeft') onPrev();
      if (!isInput && e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, onClose, onPrev, onNext]);

  useEffect(() => {
    setCopied(false);
  }, [screen?.id]);

  if (!screen) return null;
  const flow = FLOW_MAP[screen.flow];

  const handleCopy = async () => {
    const spec = [
      `Screen ${screen.code}: ${screen.title}`,
      `Flow: ${flow.title}`,
      `Pattern: ${screen.pattern} (${screen.theme} theme)`,
      `Summary: ${screen.summary}`,
      `UX Goal: ${screen.uxGoal}`,
      `Components: ${screen.components.join(', ')}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(spec);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0E0D]/70 backdrop-blur-sm p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Inspect screen ${screen.code} ${screen.title}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[1040px] max-h-[92vh] bg-white text-[#111417] rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-[minmax(360px,440px)_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left interactive device stage */}
        <div className="bg-[#ECEFF0] flex flex-col items-center justify-center p-5 md:p-7 border-b lg:border-b-0 lg:border-r border-[#E2E5E8] overflow-y-auto">
          <div className="scale-[0.86] sm:scale-[0.9] origin-center -my-8 sm:-my-6">
            <PhoneFrame screenId={screen.id} interactive darkBezel={screen.theme === 'dark'} />
          </div>
          <p className="text-[11px] text-[#555D66] mt-4 text-center">
            Interactive preview · {screen.interaction}
          </p>
        </div>

        {/* Right spec & annotation panel */}
        <div className="flex flex-col max-h-[92vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#ECEEF0] sticky top-0 bg-white/95 backdrop-blur-sm z-10">
            <div className="flex items-center gap-2 text-[12px] text-[#555D66] min-w-0">
              <span className="font-mono font-semibold text-[#1E5E4B] tabular-nums">{screen.code} / {String(total).padStart(2, '0')}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{flow.label}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onPrev}
                className="w-9 h-9 rounded-lg border border-[#E2E5E8] hover:bg-[#F4F5F6] flex items-center justify-center transition-colors"
                aria-label="Previous screen"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                className="w-9 h-9 rounded-lg border border-[#E2E5E8] hover:bg-[#F4F5F6] flex items-center justify-center transition-colors"
                aria-label="Next screen"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-lg border border-[#E2E5E8] hover:bg-[#F4F5F6] flex items-center justify-center transition-colors ml-1"
                aria-label="Close inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6 flex-1">
            <div>
              <p className="text-[12px] text-[#66707A]">
                {flow.title} · {screen.pattern} · Inspired by {SCREEN_REAL_SOURCES[screen.id] ?? 'Stillness system'}
              </p>
              <h2 className="text-[26px] font-bold tracking-tight text-[#111417] mt-1">
                {screen.title}
              </h2>
              <p className="text-[14px] text-[#454D57] leading-relaxed mt-2.5">
                {screen.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleSave(screen.id)}
                className={`h-10 px-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                  isSaved
                    ? 'bg-[#1E5E4B] text-white'
                    : 'bg-[#111417] text-white hover:bg-[#23282D]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
                {isSaved ? 'Saved to shortlist' : 'Save screen'}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="h-10 px-4 rounded-xl border border-[#D7DCE0] text-[13px] font-medium text-[#111417] hover:bg-[#F4F5F6] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#1E5E4B]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Spec copied' : 'Copy spec'}
              </button>
            </div>

            <div className="border-t border-[#ECEEF0] pt-5 space-y-5">
              <div>
                <h3 className="text-[12px] font-semibold text-[#66707A]">Design intent</h3>
                <p className="text-[14px] text-[#111417] leading-relaxed mt-1.5">{screen.uxGoal}</p>
              </div>

              <div>
                <h3 className="text-[12px] font-semibold text-[#66707A]">Key UI building blocks</h3>
                <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                  {screen.components.map((comp) => (
                    <li
                      key={comp}
                      className="text-[13px] text-[#2A3038] flex items-center gap-2 border-b border-[#F0F2F4] pb-1.5"
                    >
                      <span className="w-1 h-1 rounded-full bg-[#1E5E4B] shrink-0" />
                      {comp}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <label htmlFor="screen-note" className="block text-[12px] font-semibold text-[#66707A]">
                  Your design note
                </label>
                <textarea
                  id="screen-note"
                  rows={3}
                  value={note}
                  onChange={(e) => onSaveNote(screen.id, e.target.value)}
                  placeholder="Jot down ideas, adaptations, or copy changes for your own app..."
                  className="mt-2 w-full rounded-xl border border-[#DCE0E4] bg-[#FAFBFB] px-3.5 py-2.5 text-[13px] text-[#111417] placeholder:text-[#8A919C] focus:outline-none focus:border-[#1E5E4B] resize-none"
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-3.5 border-t border-[#ECEEF0] bg-[#FAFBFB] flex items-center justify-between text-[12px] text-[#66707A]">
            <span>Use ← and → keys to step through screens</span>
            <button
              type="button"
              onClick={onNext}
              className="font-semibold text-[#111417] hover:text-[#1E5E4B] whitespace-nowrap"
            >
              Next screen →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
