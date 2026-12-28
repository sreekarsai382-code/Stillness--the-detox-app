import React, { useEffect, useRef, useState } from 'react';
import { ScreenRenderer } from './screens/ScreenRenderer';

const BASE_W = 320;
const BASE_H = 656;

interface PhoneFrameProps {
  screenId: number;
  interactive?: boolean;
  darkBezel?: boolean;
  className?: string;
}

export function PhoneFrame({
  screenId,
  interactive = false,
  darkBezel = false,
  className = '',
}: PhoneFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(interactive ? 1 : 0.65);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || interactive) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / BASE_W);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [interactive]);

  if (interactive) {
    return (
      <div
        className={`relative rounded-[42px] p-[9px] shadow-2xl ${
          darkBezel ? 'bg-[#171B1A] ring-1 ring-white/15' : 'bg-[#191D20] ring-1 ring-black/10'
        } ${className}`}
        style={{ width: BASE_W + 18, height: BASE_H + 18 }}
      >
        <div
          className="relative rounded-[34px] overflow-hidden bg-white select-none"
          style={{ width: BASE_W, height: BASE_H }}
        >
          <ScreenRenderer screenId={screenId} />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-[22px] border border-[#E0E4E8] bg-[#FFFFFF] ${className}`}
      style={{ aspectRatio: `${BASE_W} / ${BASE_H}` }}
    >
      <div
        aria-hidden="true"
        inert
        className="origin-top-left pointer-events-none select-none"
        style={{
          width: BASE_W,
          height: BASE_H,
          transform: `scale(${scale})`,
        }}
      >
        <ScreenRenderer screenId={screenId} />
      </div>
    </div>
  );
}
