import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { AppRoute } from '../types';
import { GeotechLabView } from './labs/GeotechLabView';
import { HydraulicsLabView } from './labs/HydraulicsLabView';
import { MaterialsLabView } from './labs/MaterialsLabView';

interface SecondaryLabsViewProps {
  lab: Exclude<AppRoute, 'dashboard' | 'projects' | 'library' | 'ai-tutor' | 'learning' | 'research' | 'teacher' | 'admin' | 'lab-structural'>;
  onAskTutor: (prompt: string) => void;
}

export function SecondaryLabsView({ lab, onAskTutor }: SecondaryLabsViewProps) {
  if (lab === 'lab-geotech') return <GeotechLabView onAskTutor={onAskTutor} />;
  if (lab === 'lab-hydraulics') return <HydraulicsLabView onAskTutor={onAskTutor} />;
  if (lab === 'lab-materials') return <MaterialsLabView onAskTutor={onAskTutor} />;
  if (lab === 'lab-math') return <MathBeamOdeLab onAskTutor={onAskTutor} />;
  return <RoboticsIkLab onAskTutor={onAskTutor} />;
}

/* 05. Math & Physics — Euler-Bernoulli ODE w(x) */
function MathBeamOdeLab({ onAskTutor }: { onAskTutor: (p: string) => void }) {
  const [loadQ, setLoadQ] = useState(18);
  const [spanL, setSpanL] = useState(6);

  const curvePts = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const xi = i / 40;
      const wNorm = (16 * xi * (1 - 2 * xi * xi + xi * xi * xi)) / 5;
      const x = 50 + xi * 540;
      const y = 70 + wNorm * (loadQ / 30) * 140;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [loadQ]);

  const maxDefl = ((5 * loadQ * Math.pow(spanL, 4)) / (384 * 210e6 * 8356e-8)) * 1000;

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
            LAB 05 · EI·w⁗(x) = q
          </span>
          <h1 className="font-headline text-2xl font-semibold text-light-on-surface dark:text-dark-on-surface">
            Math &amp; Physics — Fourth-Order Beam ODE Plotter
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskTutor(
              `Derive the midspan deflection formula δmax = 5qL⁴ / (384EI) for q=${loadQ} kN/m and L=${spanL} m yielding ${maxDefl.toFixed(1)} mm.`
            )
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask Tutor</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <svg viewBox="0 0 640 250" className="w-full h-64" role="img" aria-label="Beam elastic curve">
            <line x1="50" y1="70" x2="590" y2="70" className="stroke-light-outline dark:stroke-dark-outline" strokeDasharray="5 4" strokeWidth="1.5" />
            <polyline points={curvePts} fill="none" className="stroke-light-primary dark:stroke-dark-primary" strokeWidth="3" />
            <circle cx="50" cy="70" r="5" className="fill-light-on-surface dark:fill-dark-on-surface" />
            <circle cx="590" cy="70" r="5" className="fill-light-on-surface dark:fill-dark-on-surface" />
            <text x="50" y="232" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-xs">
              IPE 300 Reference (EI = 17,548 kN·m²) · Simply Supported Exact Integral
            </text>
          </svg>
        </div>
        <div className="lg:col-span-4 p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <SliderControl label="Uniform Load q" value={loadQ} min={5} max={40} step={1} unit="kN/m" onChange={setLoadQ} />
          <SliderControl label="Span Length L" value={spanL} min={3} max={10} step={0.5} unit="m" onChange={setSpanL} />
          <MetricBox label="Exact δmax (Midspan)" value={`${maxDefl.toFixed(1)} mm`} />
        </div>
      </div>
    </main>
  );
}

/* 06. Robotics & Systems — 2-DOF Planar Inverse Kinematics */
function RoboticsIkLab({ onAskTutor }: { onAskTutor: (p: string) => void }) {
  const [targetX, setTargetX] = useState(1.2);
  const [targetY, setTargetY] = useState(0.8);
  const L1 = 1.0;
  const L2 = 0.9;

  const ik = useMemo(() => {
    const dist = Math.min(L1 + L2 - 0.02, Math.max(0.25, Math.hypot(targetX, targetY)));
    const cosQ2 = (dist * dist - L1 * L1 - L2 * L2) / (2 * L1 * L2);
    const q2 = Math.acos(Math.max(-1, Math.min(1, cosQ2)));
    const q1 = Math.atan2(targetY, targetX) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
    const j1x = L1 * Math.cos(q1);
    const j1y = L1 * Math.sin(q1);
    const eex = j1x + L2 * Math.cos(q1 + q2);
    const eey = j1y + L2 * Math.sin(q1 + q2);
    return { q1Deg: (q1 * 180) / Math.PI, q2Deg: (q2 * 180) / Math.PI, j1x, j1y, eex, eey };
  }, [targetX, targetY]);

  const toSvg = (x: number, y: number) => ({ sx: 140 + x * 145, sy: 220 - y * 145 });
  const base = toSvg(0, 0);
  const elbow = toSvg(ik.j1x, ik.j1y);
  const tip = toSvg(ik.eex, ik.eey);

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
            LAB 06 · 2-DOF KINEMATICS
          </span>
          <h1 className="font-headline text-2xl font-semibold text-light-on-surface dark:text-dark-on-surface">
            Robotics &amp; Systems — Inverse Kinematics Workbench
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskTutor(
              `Explain the elbow-down inverse kinematics solution q1=${ik.q1Deg.toFixed(1)}°, q2=${ik.q2Deg.toFixed(1)}° for target (${targetX.toFixed(2)}, ${targetY.toFixed(2)}) m.`
            )
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask Tutor</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <svg viewBox="0 0 560 280" className="w-full h-72" role="img" aria-label="2-DOF robotic manipulator arm">
            <line x1={base.sx} y1={base.sy} x2={elbow.sx} y2={elbow.sy} className="stroke-light-primary dark:stroke-dark-primary" strokeWidth="8" strokeLinecap="round" />
            <line x1={elbow.sx} y1={elbow.sy} x2={tip.sx} y2={tip.sy} className="stroke-light-success dark:stroke-dark-success" strokeWidth="6" strokeLinecap="round" />
            <circle cx={base.sx} cy={base.sy} r="8" className="fill-light-on-surface dark:fill-dark-on-surface" />
            <circle cx={elbow.sx} cy={elbow.sy} r="6" className="fill-light-surface-container-high dark:fill-dark-surface-container-high stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.5" />
            <circle cx={tip.sx} cy={tip.sy} r="6" className="fill-light-tertiary dark:fill-dark-tertiary" />
          </svg>
        </div>
        <div className="lg:col-span-4 p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <SliderControl label="Target X" value={targetX} min={0.2} max={1.8} step={0.05} unit="m" onChange={setTargetX} />
          <SliderControl label="Target Y" value={targetY} min={-0.2} max={1.6} step={0.05} unit="m" onChange={setTargetY} />
          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs">
            <MetricBox label="Joint q1" value={`${ik.q1Deg.toFixed(1)}°`} />
            <MetricBox label="Joint q2" value={`${ik.q2Deg.toFixed(1)}°`} />
          </div>
        </div>
      </div>
    </main>
  );
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex items-center justify-between text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
        <span>{label}</span>
        <span className="font-mono tabular-nums text-light-primary dark:text-dark-primary">
          {value} {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-light-primary dark:accent-dark-primary"
      />
    </label>
  );
}

function MetricBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-0.5">
      <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </span>
      <span className="font-mono text-sm font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
        {value}
      </span>
    </div>
  );
}
