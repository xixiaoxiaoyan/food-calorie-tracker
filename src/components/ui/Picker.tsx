'use client';

import { useRef, useEffect, useState, useCallback } from 'react';

interface PickerProps {
  values: number[];
  value: number;
  onChange: (v: number) => void;
  unit?: string;
  label: string;
}

const ITEM_H = 40;

export default function Picker({ values, value, onChange, unit, label }: PickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);
  const startScroll = useRef(0);

  const idx = values.indexOf(value);
  const initialIdx = idx >= 0 ? idx : 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = initialIdx * ITEM_H;
  }, [initialIdx]);

  const snap = useCallback((el: HTMLDivElement) => {
    const i = Math.round(el.scrollTop / ITEM_H);
    const clamped = Math.max(0, Math.min(i, values.length - 1));
    el.scrollTo({ top: clamped * ITEM_H, behavior: 'smooth' });
    if (values[clamped] !== value) onChange(values[clamped]);
  }, [values, value, onChange]);

  const onScroll = useCallback(() => {
    if (dragging) return;
    const el = ref.current;
    if (!el) return;
    clearTimeout((el as any)._snapTimer);
    (el as any)._snapTimer = setTimeout(() => snap(el), 120);
  }, [dragging, snap]);

  // Touch drag
  const onTouchStart = (e: React.TouchEvent) => {
    setDragging(true);
    startY.current = e.touches[0].clientY;
    startScroll.current = ref.current?.scrollTop || 0;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!dragging) return;
    const delta = startY.current - e.touches[0].clientY;
    if (ref.current) ref.current.scrollTop = startScroll.current + delta;
  };
  const onTouchEnd = () => {
    setDragging(false);
    if (ref.current) snap(ref.current);
  };

  // Mouse wheel
  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const el = ref.current;
    if (!el) return;
    el.scrollTop += e.deltaY > 0 ? ITEM_H : -ITEM_H;
    clearTimeout((el as any)._snapTimer);
    (el as any)._snapTimer = setTimeout(() => snap(el), 150);
  };

  return (
    <div className="flex flex-col items-center flex-1">
      <span className="text-[11px] font-medium mb-1.5" style={{ color: 'var(--ios-gray)' }}>{label}</span>
      <div className="relative w-full" style={{ height: ITEM_H * 3 }}>
        {/* Top/bottom fade masks */}
        <div className="absolute inset-x-0 top-0 h-[40px] z-10 pointer-events-none" style={{ background: 'linear-gradient(to bottom, var(--ios-card), transparent)' }} />
        <div className="absolute inset-x-0 bottom-0 h-[40px] z-10 pointer-events-none" style={{ background: 'linear-gradient(to top, var(--ios-card), transparent)' }} />
        {/* Selection indicator */}
        <div className="absolute inset-x-0 z-5 pointer-events-none" style={{ top: ITEM_H, height: ITEM_H }}>
          <div className="h-full border-t border-b" style={{ borderColor: 'var(--ios-separator)', background: 'rgba(0,122,255,0.04)', borderRadius: 8 }} />
        </div>
        {/* Scrollable items */}
        <div
          ref={ref}
          onScroll={onScroll}
          onWheel={onWheel}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          className="absolute inset-0 overflow-hidden"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {/* Top padding */}
          <div style={{ height: ITEM_H }} />
          {values.map((v) => {
            const selected = v === value;
            return (
              <div
                key={v}
                className="flex items-center justify-center select-none"
                style={{ height: ITEM_H }}
                onClick={() => {
                  onChange(v);
                  ref.current?.scrollTo({ top: values.indexOf(v) * ITEM_H, behavior: 'smooth' });
                }}
              >
                <span
                  className="transition-all duration-150"
                  style={{
                    fontSize: selected ? 22 : 17,
                    fontWeight: selected ? 600 : 400,
                    color: selected ? 'var(--ios-text)' : 'var(--ios-gray2)',
                  }}
                >
                  {v}{unit && <span className="text-[13px] ml-0.5">{unit}</span>}
                </span>
              </div>
            );
          })}
          {/* Bottom padding */}
          <div style={{ height: ITEM_H }} />
        </div>
      </div>
    </div>
  );
}
