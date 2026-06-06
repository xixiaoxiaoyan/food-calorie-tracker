'use client';

interface CalorieRingProps {
  consumed: number;
  target: number;
}

export default function CalorieRing({ consumed, target }: CalorieRingProps) {
  const remaining = Math.max(0, target - consumed);
  const percentage = target > 0 ? Math.min(100, (consumed / target) * 100) : 0;
  const isOver = consumed > target;

  const size = 200;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const ringColor = isOver ? 'var(--ios-red)' : percentage > 80 ? 'var(--ios-orange)' : 'var(--ios-green)';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={radius} stroke="rgba(0,0,0,0.06)" strokeWidth={strokeWidth} fill="none" />
          <circle
            cx={size/2} cy={size/2} r={radius}
            stroke={ringColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[34px] font-bold tracking-tight" style={{ color: isOver ? 'var(--ios-red)' : 'var(--ios-text)' }}>
            {remaining}
          </span>
          <span className="text-[13px] mt-0.5" style={{ color: 'var(--ios-gray)' }}>剩余千卡</span>
        </div>
      </div>
      <div className="flex gap-8 text-center">
        <div>
          <p className="text-[20px] font-semibold">{consumed}</p>
          <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>已摄入</p>
        </div>
        <div style={{ width: 0.5, background: 'var(--ios-separator)', alignSelf: 'stretch' }} />
        <div>
          <p className="text-[20px] font-semibold">{target}</p>
          <p className="text-[11px]" style={{ color: 'var(--ios-gray)' }}>目标</p>
        </div>
      </div>
    </div>
  );
}

// --------------- Macro Progress Bar (iOS style) ---------------

interface MacroBarProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
}

export function MacroBar({ label, current, target, unit, color }: MacroBarProps) {
  const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
  const isOver = current > target;

  return (
    <div className="flex items-center gap-3">
      <span className="text-[15px] w-10 shrink-0" style={{ color: 'var(--ios-text2)' }}>{label}</span>
      <div className="flex-1 h-[6px] rounded-full" style={{ background: 'rgba(0,0,0,0.06)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            backgroundColor: isOver ? 'var(--ios-red)' : color,
          }}
        />
      </div>
      <span className="text-[13px] shrink-0 tabular-nums" style={{ color: isOver ? 'var(--ios-red)' : 'var(--ios-gray)' }}>
        {Math.round(current)}/{target}{unit}
      </span>
    </div>
  );
}
