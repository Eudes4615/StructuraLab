import React from 'react';

interface SliderRowProps {
  label: React.ReactNode;
  valueDisplay: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  accentClass?: string;
}

export const SliderRow: React.FC<SliderRowProps> = ({
  label,
  valueDisplay,
  value,
  min,
  max,
  step,
  onChange,
  accentClass = 'text-light-on-surface dark:text-dark-on-surface',
}) => {
  return (
    <div className="flex flex-col gap-1.5 p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {label}
        </span>
        <span className={`font-mono text-[12px] tabular-nums font-medium ${accentClass}`}>
          {valueDisplay}
        </span>
      </div>
      <input
        type="range"
        className="lab-slider w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
};

interface ReadoutRowProps {
  label: React.ReactNode;
  value: string;
  valueClass?: string;
}

export const ReadoutRow: React.FC<ReadoutRowProps> = ({
  label,
  value,
  valueClass = 'text-light-on-surface dark:text-dark-on-surface',
}) => (
  <div className="flex items-center justify-between gap-2 p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
    <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
      {label}
    </span>
    <span className={`font-mono text-[12px] tabular-nums ${valueClass}`}>{value}</span>
  </div>
);
