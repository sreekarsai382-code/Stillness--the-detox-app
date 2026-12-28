import React, { useEffect, useMemo, useState } from 'react';
import { Search, Bookmark, Download, Grid3X3, LayoutGrid, Rows3, RotateCcw } from 'lucide-react';
import { FLOWS, FLOW_MAP, FlowId, SCREENS, ScreenSpec } from '../../data/screens';
import { SCREEN_REAL_SOURCES } from '../../data/research';
import { PhoneFrame } from '../PhoneFrame';
import { ScreenInspectorModal } from '../ScreenInspectorModal';
import { FlowsView } from '../FlowsView';

type AtlasTab = 'grid' | 'flows' | 'saved';
type Density = 'compact' | 'standard' | 'comfort';

const STORAGE_SAVED = 'stillness_saved_screens_v1';
const STORAGE_NOTES = 'stillness_screen_notes_v1';

export function AtlasView() {
  const [tab, setTab] = useState<AtlasTab>('grid');
  const [flowFilter, setFlowFilter] = useState<FlowId | 'all'>('all');
  const [themeFilter, setThemeFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [query, setQuery] = useState('');
  const [density, setDensity] = useState<Density>('standard');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [notes, setNotes] = useState<Record<number, string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NOTES);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  const toggleSave = (id: number) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const saveNote = (id: number, note: string) => {
    setNotes((prev) => ({ ...prev, [id]: note }));
  };

  const filteredScreens = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCREENS.filter((s) => {
      if (flowFilter !== 'all' && s.flow !== flowFilter) return false;
      if (themeFilter !== 'all' && s.theme !== themeFilter) return false;
      if (!q) return true;
      const src = (SCREEN_REAL_SOURCES[s.id] ?? '').toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        s.code.includes(q) ||
        s.pattern.toLowerCase().includes(q) ||
        src.includes(q) ||
        FLOW_MAP[s.flow].title.toLowerCase().includes(q)
      );
    });
  }, [flowFilter, themeFilter, query]);

  const savedScreens = useMemo(
    () => SCREENS.filter((s) => savedIds.includes(s.id)),
    [savedIds]
  );

  const activeList = tab === 'saved' ? savedScreens : filteredScreens;
  const selectedScreen =
    selectedId !== null ? SCREENS.find((s) => s.id === selectedId) ?? null : null;

  const stepSelected = (delta: number) => {
    if (selectedId === null) return;
    const pool = activeList.length > 0 ? activeList : SCREENS;
    const idx = pool.findIndex((s) => s.id === selectedId);
    const current = idx === -1 ? 0 : idx;
    setSelectedId(pool[(current + delta + pool.length) % pool.length].id);
  };

  const exportCsv = (items: ScreenSpec[]) => {
    const header = ['Code', 'Title', 'Flow', 'Pattern', 'Real App Inspiration', 'Note'];
    const rows = items.map((s) => [
      s.code,
      s.title,
      FLOW_MAP[s.flow].title,
      s.pattern,
      SCREEN_REAL_SOURCES[s.id] ?? '',
      notes[s.id] ?? '',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stillness-50-screen-atlas-${items.length}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const gridClass =
    density === 'compact'
      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4'
      : density === 'standard'
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8';

  const resetFilters = () => {
    setFlowFilter('all');
    setThemeFilter('all');
    setQuery('');
  };

  return (
    <div className="max-w-[1260px] mx-auto px-6 md:px-10 py-10 md:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E2E5E8] dark:border-[#1E2725] pb-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] text-[#1E5E4B] dark:text-[#7EC0AA]">
            50-Screen Mobile Reference Blueprint
          </p>
          <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold tracking-tight leading-[1.1] mt-2">
            Pattern atlas
          </h1>
          <p className="text-[15px] text-[#555D66] dark:text-[#98A6A2] mt-2 leading-relaxed">
            Original interactive mobile screen concepts mapped to the real-world app patterns they reflect. Clearly labeled by source inspiration.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-[#E8EBEE] dark:bg-[#19211F] rounded-xl">
            {([
              { id: 'grid', label: 'Grid' },
              { id: 'flows', label: 'Flows' },
              { id: 'saved', label: `Saved (${savedIds.length})` },
            ] as { id: AtlasTab; label: string }[]).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  tab === t.id
                    ? 'bg-white dark:bg-[#0B0F0E] text-[#111417] dark:text-white shadow-sm'
                    : 'text-[#555D66] dark:text-[#98A6A2]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => exportCsv(activeList)}
            className="h-9 px-3.5 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#131918] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      {tab === 'grid' && (
        <>
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#7C8590] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search screens or real-app patterns (e.g. one sec, Opal)..."
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#131918] border border-[#DCE0E4] dark:border-[#2C3835] text-[13px] focus:outline-none focus:border-[#1E5E4B]"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#E8EBEE] dark:bg-[#19211F] rounded-lg">
                  {(['all', 'light', 'dark'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setThemeFilter(t)}
                      className={`px-3 py-1 rounded-md text-[12px] font-medium capitalize cursor-pointer ${
                        themeFilter === t
                          ? 'bg-white dark:bg-[#0B0F0E] text-[#111417] dark:text-white shadow-sm'
                          : 'text-[#555D66] dark:text-[#98A6A2]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="hidden sm:flex items-center gap-1 p-1 bg-[#E8EBEE] dark:bg-[#19211F] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setDensity('compact')}
                    aria-label="Compact grid"
                    className={`p-1.5 rounded-md cursor-pointer ${density === 'compact' ? 'bg-white dark:bg-[#0B0F0E] shadow-sm' : 'text-[#66707A]'}`}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDensity('standard')}
                    aria-label="Standard grid"
                    className={`p-1.5 rounded-md cursor-pointer ${density === 'standard' ? 'bg-white dark:bg-[#0B0F0E] shadow-sm' : 'text-[#66707A]'}`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDensity('comfort')}
                    aria-label="Spacious grid"
                    className={`p-1.5 rounded-md cursor-pointer ${density === 'comfort' ? 'bg-white dark:bg-[#0B0F0E] shadow-sm' : 'text-[#66707A]'}`}
                  >
                    <Rows3 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flow-scroll flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setFlowFilter('all')}
                className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  flowFilter === 'all'
                    ? 'bg-[#111417] dark:bg-white text-white dark:text-[#111417]'
                    : 'bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] text-[#555D66] dark:text-[#98A6A2]'
                }`}
              >
                All 50
              </button>
              {FLOWS.map((flow) => (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() => setFlowFilter(flow.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    flowFilter === flow.id
                      ? 'bg-[#1E5E4B] dark:bg-[#7EC0AA] text-white dark:text-[#0B0F0E]'
                      : 'bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] text-[#555D66] dark:text-[#98A6A2]'
                  }`}
                >
                  {flow.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[12px] text-[#66707A] dark:text-[#98A6A2]">
            <span className="tabular-nums">
              Showing {filteredScreens.length} of {SCREENS.length} blueprint screens
            </span>
            {(flowFilter !== 'all' || themeFilter !== 'all' || query) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-medium text-[#111417] dark:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>

          <div className={`grid ${gridClass}`}>
            {filteredScreens.map((screen) => {
              const isSaved = savedIds.includes(screen.id);
              return (
                <article
                  key={screen.id}
                  className="group bg-white dark:bg-[#131918] rounded-3xl border border-[#E2E5E8] dark:border-[#232D2B] p-3.5 transition-shadow hover:shadow-lg"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect screen ${screen.code} ${screen.title}`}
                    onClick={() => setSelectedId(screen.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(screen.id);
                      }
                    }}
                    className="block w-full rounded-[22px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5E4B] cursor-pointer"
                  >
                    <PhoneFrame screenId={screen.id} />
                  </div>
                  <div className="mt-3 px-0.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono text-[#1E5E4B] dark:text-[#7EC0AA] tabular-nums truncate">
                        {screen.code} · {SCREEN_REAL_SOURCES[screen.id] ?? FLOW_MAP[screen.flow].label}
                      </p>
                      <h3 className="text-[14px] font-semibold truncate mt-0.5">
                        {screen.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSave(screen.id)}
                      aria-label={isSaved ? 'Remove saved screen' : 'Save screen'}
                      className={`p-2 rounded-lg shrink-0 cursor-pointer ${
                        isSaved
                          ? 'text-[#1E5E4B] dark:text-[#7EC0AA] bg-[#E8F1ED] dark:bg-[#182A24]'
                          : 'text-[#8A919C] hover:bg-[#F4F5F6] dark:hover:bg-white/5'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {tab === 'flows' && (
        <FlowsView
          screens={SCREENS}
          savedIds={savedIds}
          onSelect={(s) => setSelectedId(s.id)}
          onToggleSave={toggleSave}
        />
      )}

      {tab === 'saved' && (
        savedScreens.length === 0 ? (
          <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-14 text-center">
            <Bookmark className="w-7 h-7 text-[#8A919C] mx-auto mb-3" />
            <h2 className="text-[18px] font-bold">No screens saved yet</h2>
            <p className="text-[13.5px] text-[#555D66] dark:text-[#98A6A2] mt-1">
              Bookmark any screen in the grid or flow view to build a shortlist.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {savedScreens.map((screen) => (
              <article key={screen.id} className="bg-white dark:bg-[#131918] rounded-3xl border border-[#E2E5E8] dark:border-[#232D2B] p-3.5">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(screen.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(screen.id);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <PhoneFrame screenId={screen.id} />
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-[#1E5E4B] dark:text-[#7EC0AA] truncate">
                      {screen.code} · {SCREEN_REAL_SOURCES[screen.id]}
                    </p>
                    <h3 className="text-[14px] font-semibold truncate">{screen.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSave(screen.id)}
                    aria-label="Remove bookmark"
                    className="p-2 rounded-lg text-[#1E5E4B] dark:text-[#7EC0AA] bg-[#E8F1ED] dark:bg-[#182A24] cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      )}

      <ScreenInspectorModal
        screen={selectedScreen}
        total={SCREENS.length}
        isSaved={selectedScreen ? savedIds.includes(selectedScreen.id) : false}
        note={selectedScreen ? notes[selectedScreen.id] ?? '' : ''}
        onClose={() => setSelectedId(null)}
        onPrev={() => stepSelected(-1)}
        onNext={() => stepSelected(1)}
        onToggleSave={toggleSave}
        onSaveNote={saveNote}
      />
    </div>
  );
}
