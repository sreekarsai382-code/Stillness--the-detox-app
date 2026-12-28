import React, { useEffect, useState } from 'react';
import { Plus, Sunrise, Briefcase, Moon, MapPin, Calendar as CalendarIcon, Check, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { AmbientSound } from '../../types/detox';
import { calmAudio } from '../../utils/audio';
import { StatusBar, HomeIndicator, MobileTabBar, MobileToggle, MiniHeader } from './ScreenShared';

export function Screen28WeeklyCalendar() {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const [day, setDay] = useState(0);
  const blocks = [
    { time: '06:30', dur: '90m', title: 'Morning quiet', color: 'bg-[#E8F1ED] border-[#BBD5C9] text-[#154336]' },
    { time: '09:30', dur: '180m', title: 'Deep work shield', color: 'bg-[#111417] border-[#111417] text-white' },
    { time: '22:00', dur: '8.5h', title: 'Digital sunset', color: 'bg-[#ECEEF0] border-[#D3D8DE] text-[#2A3038]' },
  ];
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <MiniHeader
        title="Schedules"
        subtitle="3 active rules today"
        right={
          <div className="w-8 h-8 rounded-full bg-[#1E5E4B] text-white flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
        }
      />

      <div className="grid grid-cols-7 gap-1 px-5 pb-4 border-b border-[#ECEEF0]">
        {days.map((d, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setDay(i)}
            className={`flex flex-col items-center py-2 rounded-xl text-[11px] font-semibold transition-colors ${
              day === i ? 'bg-[#1E5E4B] text-white' : 'bg-[#F4F5F6] text-[#555D66]'
            }`}
          >
            <span>{d}</span>
            <span className="font-mono text-[10px] mt-0.5 tabular-nums">{14 + i}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 px-5 pt-4 space-y-3">
        {blocks.map((b) => (
          <div key={b.title} className="flex gap-3">
            <span className="w-10 text-[10.5px] font-mono text-[#7C8590] pt-3 tabular-nums">{b.time}</span>
            <div className={`flex-1 rounded-2xl border p-3.5 ${b.color}`}>
              <p className="text-[13px] font-semibold">{b.title}</p>
              <p className="text-[10.5px] opacity-75 mt-0.5 font-mono tabular-nums">
                {b.dur} · {day >= 5 ? 'Weekend mode' : 'Strict pause'}
              </p>
            </div>
          </div>
        ))}
      </div>
      <MobileTabBar active="schedules" />
    </div>
  );
}

export function Screen29MorningRoutine() {
  const [enabled, setEnabled] = useState(true);
  const [checks, setChecks] = useState([true, false, false]);
  const habits = ['Glass of water', 'Step outside 5m', 'Write 1 daily priority'];
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <div className="flex-1 px-5 pt-4">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-xl bg-[#E8F1ED] text-[#1E5E4B] flex items-center justify-center">
            <Sunrise className="w-5 h-5" />
          </div>
          <MobileToggle checked={enabled} onChange={setEnabled} />
        </div>
        <h3 className="text-[21px] font-bold tracking-tight mt-3">Morning quiet</h3>
        <p className="text-[12px] text-[#66707A] mt-0.5 font-mono tabular-nums">06:30 AM – 08:00 AM daily</p>

        <div className="mt-5 bg-white rounded-2xl border border-[#E2E5E8] p-4 space-y-2.5">
          <p className="text-[11px] font-semibold text-[#555D66]">Unlock after completing</p>
          {habits.map((h, i) => (
            <button
              key={h}
              type="button"
              onClick={() => setChecks((p) => p.map((x, idx) => (idx === i ? !x : x)))}
              className="w-full flex items-center gap-2.5 py-1.5 text-left"
            >
              <div
                className={`w-4 h-4 rounded flex items-center justify-center border ${
                  checks[i] ? 'bg-[#1E5E4B] border-[#1E5E4B] text-white' : 'border-[#CBD1D8]'
                }`}
              >
                {checks[i] && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
              <span className={`text-[12.5px] ${checks[i] ? 'line-through text-[#7C8590]' : 'text-[#111417]'}`}>
                {h}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-3 bg-white rounded-2xl border border-[#E2E5E8] p-3.5 flex items-center justify-between text-[12px]">
          <span className="text-[#555D66]">Allowed apps</span>
          <span className="font-semibold">Phone, Maps, Weather</span>
        </div>
      </div>
      <div className="px-5 pb-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold">
          Save morning rule
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen30WorkSchedule() {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const [activeDays, setActiveDays] = useState([true, true, true, true, true, false, false]);
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <div className="flex-1 px-5 pt-4">
        <div className="w-10 h-10 rounded-xl bg-[#111417] text-white flex items-center justify-center">
          <Briefcase className="w-4 h-4" />
        </div>
        <h3 className="text-[21px] font-bold tracking-tight mt-3">Deep work hours</h3>
        <p className="text-[12px] text-[#66707A] mt-0.5">Keeps social and video quiet during focus blocks</p>

        <div className="grid grid-cols-2 gap-2.5 mt-5">
          <div className="p-3 rounded-xl bg-[#F6F7F7]">
            <p className="text-[10px] text-[#66707A]">Start</p>
            <p className="text-[18px] font-bold font-mono tabular-nums mt-0.5">09:30</p>
          </div>
          <div className="p-3 rounded-xl bg-[#F6F7F7]">
            <p className="text-[10px] text-[#66707A]">End</p>
            <p className="text-[18px] font-bold font-mono tabular-nums mt-0.5">17:30</p>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[11px] text-[#66707A] mb-2">Repeat on</p>
          <div className="grid grid-cols-7 gap-1.5">
            {days.map((d, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveDays((p) => p.map((x, idx) => (idx === i ? !x : x)))}
                className={`h-9 rounded-lg text-[11px] font-semibold border transition-colors ${
                  activeDays[i]
                    ? 'bg-[#1E5E4B] border-[#1E5E4B] text-white'
                    : 'bg-white border-[#E2E5E8] text-[#7C8590]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#ECEEF0] space-y-2.5 text-[12px]">
          <div className="flex justify-between">
            <span className="text-[#555D66]">Midday break</span>
            <span className="font-mono text-[#111417]">12:30 – 13:15</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#555D66]">Blocked group</span>
            <span className="font-semibold text-[#1E5E4B]">Core Shield (11)</span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#1E5E4B] text-white text-[13px] font-semibold">
          Save work schedule
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen31BedtimeSunset() {
  const [on, setOn] = useState(true);
  const [startHour, setStartHour] = useState(22);
  const [ambient, setAmbient] = useState<AmbientSound>('silence');

  useEffect(() => {
    return () => {
      calmAudio.stop(450);
    };
  }, []);

  const selectAmbient = (sound: AmbientSound) => {
    setAmbient(sound);
    if (sound === 'silence') {
      calmAudio.stop(450);
    } else {
      calmAudio.play(sound);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0D1214] text-white">
      <div className="relative h-36 shrink-0 overflow-hidden">
        <img
          src={ASSETS.eveningDusk}
          alt="Dusk ocean horizon"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#0D1214]" />
        <div className="absolute top-0 inset-x-0">
          <StatusBar dark />
        </div>
        <div className="absolute bottom-2 left-5 right-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="w-4 h-4 text-[#89C2AE]" />
            <h3 className="text-[19px] font-bold">Digital sunset</h3>
          </div>
          <MobileToggle
            checked={on}
            onChange={(next) => {
              if (!next && ambient !== 'silence') {
                calmAudio.stop(450);
                setAmbient('silence');
              }
              setOn(next);
            }}
            dark
          />
        </div>
      </div>

      <div className="flex-1 px-5 pt-3 space-y-3.5">
        <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] text-white/60">Starts nightly</span>
            <span className="font-mono text-[22px] font-semibold tabular-nums">{startHour}:00</span>
          </div>
          <input
            type="range"
            min={20}
            max={23}
            value={startHour}
            onChange={(e) => setStartHour(parseInt(e.target.value, 10))}
            className="w-full mt-2.5 accent-[#7EC0AA]"
          />
          <div className="flex justify-between text-[10px] font-mono text-white/45 mt-1">
            <span>20:00</span>
            <span>21:00</span>
            <span>22:00</span>
            <span>23:00</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-white/65">
            <span className="flex items-center gap-1">
              {ambient === 'silence' ? (
                <VolumeX className="w-3 h-3 text-white/50" />
              ) : (
                <Volume2 className="w-3 h-3 text-[#89C2AE]" />
              )}
              Wind-down sound
            </span>
            {ambient === 'delta' && <span className="text-[#89C2AE]">2.5 Hz binaural</span>}
          </div>
          <div
            className="grid grid-cols-4 gap-1 rounded-xl bg-white/[0.05] border border-white/10 p-1"
            role="group"
            aria-label="Mobile bedtime ambient sound"
          >
            {([
              { id: 'silence' as const, label: 'Off' },
              { id: 'rain' as const, label: 'Rain' },
              { id: 'forest' as const, label: 'Wind' },
              { id: 'delta' as const, label: 'Delta' },
            ]).map((opt) => {
              const active = ambient === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectAmbient(opt.id)}
                  className={`h-8 rounded-lg text-[10.5px] font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? opt.id === 'silence'
                        ? 'bg-white/20 text-white'
                        : 'bg-[#89C2AE] text-[#0B1411] font-semibold'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 text-[11.5px]">
          <div className="flex justify-between border-b border-white/10 pb-2">
            <span className="text-white/65">Color fade</span>
            <span className="text-[#89C2AE]">Grayscale at {startHour - 1}:30</span>
          </div>
          <div className="flex justify-between border-b border-white/10 pb-2">
            <span className="text-white/65">Morning release</span>
            <span className="font-mono">06:30</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/65">Emergency bypass</span>
            <span>Calls & Alarm</span>
          </div>
        </div>
      </div>
      <div className="px-5 pb-2">
        <button
          type="button"
          onClick={() => {
            calmAudio.stop(450);
            setAmbient('silence');
          }}
          className="w-full h-10 rounded-xl bg-white text-[#111417] text-[13px] font-semibold cursor-pointer"
        >
          Done
        </button>
      </div>
      <HomeIndicator dark />
    </div>
  );
}

export function Screen32LocationShield() {
  const [zone, setZone] = useState('Studio');
  const zones = [
    { name: 'Studio', radius: '150m · Deep Work', active: true },
    { name: 'Public Library', radius: '100m · Strict Study', active: true },
    { name: 'Home', radius: '80m · Evening Calm', active: false },
  ];
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="Location rules" subtitle="Auto-shield when you arrive" />

      <div className="px-5">
        <div className="relative h-40 rounded-2xl bg-[#E9ECEB] border border-[#D7DDD9] overflow-hidden">
          <svg viewBox="0 0 280 160" className="w-full h-full">
            <path d="M0 40 L280 65 M0 110 L280 95 M70 0 L95 160 M190 0 L165 160" stroke="#D2D8D5" strokeWidth="6" fill="none" />
            <path d="M35 0 L20 160 M240 0 L255 160 M0 140 L280 130" stroke="#DDE2DF" strokeWidth="2" fill="none" />
            <circle cx="140" cy="78" r="46" fill="#1E5E4B" fillOpacity="0.12" stroke="#1E5E4B" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="140" cy="78" r="7" fill="#1E5E4B" />
            <circle cx="140" cy="78" r="3" fill="#FFFFFF" />
          </svg>
          <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-white/95 border border-[#E2E5E8] text-[10.5px] font-semibold flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#1E5E4B]" /> {zone} · 150m
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 pt-4 space-y-2">
        {zones.map((z) => (
          <button
            key={z.name}
            type="button"
            onClick={() => setZone(z.name)}
            className={`w-full flex items-center justify-between p-3 rounded-xl border text-left ${
              zone === z.name ? 'bg-white border-[#1E5E4B]' : 'bg-white/75 border-[#E2E5E8]'
            }`}
          >
            <div>
              <p className="text-[12.5px] font-semibold">{z.name}</p>
              <p className="text-[10.5px] text-[#66707A]">{z.radius}</p>
            </div>
            <span className={`text-[10.5px] font-medium ${z.active ? 'text-[#1E5E4B]' : 'text-[#7C8590]'}`}>
              {z.active ? 'On' : 'Paused'}
            </span>
          </button>
        ))}
      </div>
      <MobileTabBar active="schedules" />
    </div>
  );
}

export function Screen33CalendarSync() {
  const [events, setEvents] = useState([
    { title: 'Product Strategy Block', time: '10:00 – 11:30', on: true },
    { title: 'Design Critique 1:1', time: '14:00 – 14:45', on: true },
    { title: 'Deep Writing Sprint', time: '16:00 – 17:15', on: false },
  ]);
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <MiniHeader title="Calendar sync" subtitle="Read-only local event matching" />

      <div className="px-5">
        <div className="rounded-2xl bg-[#F2F7F5] border border-[#CFE0D8] p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white text-[#1E5E4B] flex items-center justify-center border border-[#D7E4DE]">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[12.5px] font-semibold text-[#154336]">Apple Calendar linked</p>
            <p className="text-[10.5px] text-[#4C655B]">Keywords: Focus, Writing, 1:1, Study</p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 pt-5 space-y-2.5">
        <p className="text-[11px] font-semibold text-[#66707A]">Today’s matched blocks</p>
        {events.map((ev, idx) => (
          <div key={ev.title} className="rounded-xl border border-[#E5E8EC] p-3 flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold">{ev.title}</p>
              <p className="text-[10.5px] font-mono text-[#66707A] tabular-nums">{ev.time}</p>
            </div>
            <MobileToggle
              checked={ev.on}
              onChange={(v) => setEvents((p) => p.map((x, i) => (i === idx ? { ...x, on: v } : x)))}
            />
          </div>
        ))}
      </div>
      <div className="px-5 pb-3 text-center text-[10.5px] text-[#7C8590]">
        Event titles are never uploaded
      </div>
      <MobileTabBar active="schedules" />
    </div>
  );
}
