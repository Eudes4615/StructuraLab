import React from 'react';
import { StageIndex } from '../types';

interface WorkflowNavProps {
  stages: { index: StageIndex; label: string }[];
  activeStage: StageIndex;
  onSelectStage: (stage: StageIndex) => void;
  ariaLabel: string;
}

export const WorkflowNav: React.FC<WorkflowNavProps> = ({
  stages,
  activeStage,
  onSelectStage,
  ariaLabel,
}) => {
  return (
    <nav aria-label={ariaLabel} className="flex flex-wrap items-center gap-gutter-xs">
      {stages.map((s) => {
        const active = s.index === activeStage;
        return (
          <button
            key={s.index}
            type="button"
            onClick={() => onSelectStage(s.index)}
            aria-current={active ? 'page' : undefined}
            className={`px-gutter-md py-1.5 rounded text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {s.index}. {s.label}
          </button>
        );
      })}
    </nav>
  );
};
