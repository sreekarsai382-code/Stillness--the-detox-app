import React from 'react';
import {
  Wifi,
  BatteryFull,
  Home,
  Shield,
  BarChart2,
  Calendar,
  User,
  Camera,
  MessageCircle,
  Play,
  Globe,
  ShoppingBag,
  Newspaper,
  Gamepad2,
  Mail,
} from 'lucide-react';

export function StatusBar({ dark = false }: { dark?: boolean }) {
  const tone = dark ? 'text-white/90' : 'text-[#111417]';
  return (
    <div className={`flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-semibold tracking-tight select-none shrink-0 ${tone}`}>
      <span className="tabular-nums">9:41</span>
      <div className="w-[64px] h-[18px] rounded-full bg-black/95" aria-hidden="true" />
      <div className="flex items-center gap-1">
        <Wifi className="w-3 h-3 stroke-[2.2]" />
        <BatteryFull className="w-4 h-4 stroke-[2]" />
      </div>
    </div>
  );
}

export function HomeIndicator({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex justify-center pb-2 pt-1.5 shrink-0">
      <div className={`w-24 h-1 rounded-full ${dark ? 'bg-white/30' : 'bg-[#111417]/20'}`} />
    </div>
  );
}

export type TabKey = 'home' | 'shield' | 'schedules' | 'insights' | 'profile';

export function MobileTabBar({
  active = 'home',
  dark = false,
}: {
  active?: TabKey;
  dark?: boolean;
}) {
  const items: { key: TabKey; label: string; Icon: React.ElementType }[] = [
    { key: 'home', label: 'Today', Icon: Home },
    { key: 'shield', label: 'Shield', Icon: Shield },
    { key: 'schedules', label: 'Rules', Icon: Calendar },
    { key: 'insights', label: 'Insights', Icon: BarChart2 },
    { key: 'profile', label: 'You', Icon: User },
  ];
  return (
    <div
      className={`shrink-0 border-t px-2 pt-1.5 pb-1 ${
        dark
          ? 'bg-[#0F1312]/95 border-white/10 text-white/45'
          : 'bg-white/95 border-[#E6E8EB] text-[#8B939D]'
      }`}
    >
      <div className="grid grid-cols-5">
        {items.map(({ key, label, Icon }) => {
          const isActive = key === active;
          return (
            <div
              key={key}
              className={`flex flex-col items-center gap-0.5 py-0.5 ${
                isActive ? (dark ? 'text-[#89C2AE]' : 'text-[#1E5E4B]') : ''
              }`}
            >
              <Icon className="w-[16px] h-[16px] stroke-[2]" />
              <span className="text-[9px] font-medium leading-none">{label}</span>
            </div>
          );
        })}
      </div>
      <div className="flex justify-center mt-1.5 pb-0.5">
        <div className={`w-24 h-1 rounded-full ${dark ? 'bg-white/25' : 'bg-[#111417]/20'}`} />
      </div>
    </div>
  );
}

export function MobileToggle({
  checked,
  onChange,
  dark = false,
}: {
  checked: boolean;
  onChange?: (val: boolean) => void;
  dark?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(!checked);
      }}
      className={`relative w-9 h-5 rounded-full transition-colors duration-200 shrink-0 ${
        checked
          ? dark
            ? 'bg-[#4D9E85]'
            : 'bg-[#1E5E4B]'
          : dark
          ? 'bg-white/15'
          : 'bg-[#D6DAE0]'
      }`}
      aria-pressed={checked}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function AppGlyph({
  kind,
  size = 'md',
}: {
  kind: 'social' | 'video' | 'chat' | 'web' | 'shop' | 'news' | 'game' | 'mail';
  size?: 'sm' | 'md';
}) {
  const map = {
    social: { bg: 'bg-[#ECEEF0] text-[#2A3038]', Icon: Camera },
    video: { bg: 'bg-[#E8F1ED] text-[#1E5E4B]', Icon: Play },
    chat: { bg: 'bg-[#EBF0F5] text-[#2C4A6E]', Icon: MessageCircle },
    web: { bg: 'bg-[#ECEEF0] text-[#454D57]', Icon: Globe },
    shop: { bg: 'bg-[#F2EFEA] text-[#6B5335]', Icon: ShoppingBag },
    news: { bg: 'bg-[#ECEEF0] text-[#353C45]', Icon: Newspaper },
    game: { bg: 'bg-[#EFECEB] text-[#64413B]', Icon: Gamepad2 },
    mail: { bg: 'bg-[#EAEFF2] text-[#334E5E]', Icon: Mail },
  };
  const { bg, Icon } = map[kind];
  const dims = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-lg';
  const iconDims = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  return (
    <div className={`${dims} ${bg} flex items-center justify-center shrink-0`}>
      <Icon className={`${iconDims} stroke-[1.9]`} />
    </div>
  );
}

export function ProgressRing({
  size = 136,
  stroke = 7,
  progress = 0.65,
  dark = false,
  children,
}: {
  size?: number;
  stroke?: number;
  progress: number;
  dark?: boolean;
  children?: React.ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const offset = circumference * (1 - clamped);
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={dark ? 'rgba(255,255,255,0.12)' : '#E5E8EC'}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={dark ? '#7EC0AA' : '#1E5E4B'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}

export function MiniHeader({
  title,
  subtitle,
  right,
  dark = false,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-2 px-5 pt-2 pb-3 shrink-0">
      <div className="min-w-0">
        <h4
          className={`text-[18px] font-bold tracking-tight leading-tight ${
            dark ? 'text-white' : 'text-[#111417]'
          }`}
        >
          {title}
        </h4>
        {subtitle && (
          <p className={`text-[11px] mt-0.5 ${dark ? 'text-white/60' : 'text-[#66707A]'}`}>
            {subtitle}
          </p>
        )}
      </div>
      {right}
    </div>
  );
}
