import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Download, Eye, RefreshCw, Send, X } from 'lucide-react';
import { AssignmentItem, StudentVariant } from '../../types';
import { GRADE_DISTRIBUTION } from '../../data/seedData';

interface NotifyFn {
  (text: string, tone?: 'success' | 'info'): void;
}

const PROFILE_INERTIA: Record<StudentVariant['profile'], number> = {
  'IPE 200': 1943,
  'IPE 240': 3892,
  'HEA 180': 2510,
};

function generateVariants(count = 4, seed = Date.now()): StudentVariant[] {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const profiles: StudentVariant['profile'][] = ['IPE 200', 'IPE 240', 'HEA 180'];
  return Array.from({ length: count }, (_, idx) => {
    const lengthM = Number((3.5 + rand() * 2.5).toFixed(2));
    const loadKnM = Number((12 + rand() * 16).toFixed(1));
    const profile = profiles[Math.floor(rand() * profiles.length)];
    const maxMomentKnM = Number(((loadKnM * lengthM * lengthM) / 8).toFixed(1));
    return {
      studentId: `ETU-${String(104 + idx).padStart(3, '0')}`,
      lengthM,
      loadKnM,
      profile,
      maxMomentKnM,
      inertiaCm4: PROFILE_INERTIA[profile],
    };
  });
}

/* -------------------------------------------------------------------------- */
/* 1. Création de Devoirs & TP Paramétrés                                     */
/* -------------------------------------------------------------------------- */
interface AssignmentCreatorProps {
  assignments: AssignmentItem[];
  onPublish: (item: AssignmentItem) => void;
  onNotify: NotifyFn;
}

export const AssignmentCreatorView: React.FC<AssignmentCreatorProps> = ({
  assignments,
  onPublish,
  onNotify,
}) => {
  const [title, setTitle] = useState('DM-03 Stabilité & Flambement');
  const [cohort, setCohort] = useState('ING-GC3 (42 étudiants)');
  const [tolerance, setTolerance] = useState('± 2.0 %');
  const [tutorPolicy, setTutorPolicy] = useState<'exam' | 'guided' | 'off'>('exam');
  const [dueDate, setDueDate] = useState('2027-01-18');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [variantsSeed, setVariantsSeed] = useState(4207);

  const variants = useMemo(() => generateVariants(4, variantsSeed), [variantsSeed]);

  const handlePublish = () => {
    const totalStudents = cohort.includes('42') ? 42 : 48;
    const newItem: AssignmentItem = {
      id: `asg-${Date.now()}`,
      code: title.split(' ')[0] || 'DM-04',
      title: title.replace(/^DM-\d+\s*/i, '') || title,
      cohort,
      tolerance,
      variablesSummary: 'L ∈ [3.5, 6.0] m, q₀ ∈ [12, 28] kN/m, Profilé ∈ {IPE 200, IPE 240, HEA 180}.',
      tutorPolicy,
      status: 'Publié',
      dueDate,
      submissionsCount: 0,
      totalStudents,
    };
    onPublish(newItem);
    onNotify(`Devoir « ${title} » publié auprès de ${cohort}`);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-8 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <h1 className="font-headline text-[17px] font-semibold">
            Configuration du devoir : {title}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Intitulé du devoir
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Cohorte cible
              </span>
              <select
                value={cohort}
                onChange={(e) => setCohort(e.target.value)}
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
              >
                <option>ING-GC3 (42 étudiants)</option>
                <option>L3-MECA (48 étudiants)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tolérance numérique
              </span>
              <input
                type="text"
                value={tolerance}
                onChange={(e) => setTolerance(e.target.value)}
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Date limite de rendu
              </span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
              />
            </label>
          </div>

          <div className="p-3.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] leading-relaxed">
            Variables randomisées par étudiant : L ∈ [3.5, 6.0] m, q₀ ∈ [12, 28] kN/m, Profilé ∈ {'{'}IPE 200, IPE 240, HEA 180{'}'}.
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePublish}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publier le devoir</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary font-label text-[13px] font-medium shrink-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Prévisualiser la correction</span>
            </button>
          </div>
        </section>

        <aside className="lg:col-span-4 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 h-fit">
          <div>
            <h2 className="font-headline text-[17px] font-semibold">Politique Tuteur IA</h2>
            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {tutorPolicy === 'exam'
                ? "Mode examen : indices conceptuels autorisés, dérivation complète masquée jusqu'au rendu."
                : tutorPolicy === 'guided'
                ? 'Mode guidé : décomposition par étapes autorisée avec vérification dimensionnelle SI.'
                : 'Tuteur désactivé pour cette évaluation sommative.'}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {[
              { id: 'exam' as const, label: 'Mode examen (recommandé)' },
              { id: 'guided' as const, label: 'Accompagnement guidé' },
              { id: 'off' as const, label: 'Tuteur désactivé' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTutorPolicy(opt.id)}
                className={`px-3 py-2 rounded text-left text-[12px] font-medium border transition-colors cursor-pointer ${
                  tutorPolicy === opt.id
                    ? 'bg-light-secondary-container/20 dark:bg-dark-secondary-container/40 border-light-secondary dark:border-dark-secondary text-light-secondary dark:text-dark-secondary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </aside>
      </div>

      {/* Published & Draft Assignments Table */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <h2 className="font-headline text-[16px] font-semibold mb-3">
          Devoirs &amp; TP de la session
        </h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4">Code</th>
              <th className="py-2 pr-4">Intitulé</th>
              <th className="py-2 pr-4">Cohorte</th>
              <th className="py-2 pr-4">Échéance</th>
              <th className="py-2 pr-4">Rendus</th>
              <th className="py-2">Statut</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
            {assignments.map((item) => (
              <tr key={item.id}>
                <td className="py-3 pr-4 text-light-primary dark:text-dark-primary font-semibold whitespace-nowrap">
                  {item.code}
                </td>
                <td className="py-3 pr-4 font-body text-[13px] min-w-[200px]">
                  {item.title}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.cohort}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap">{item.dueDate}</td>
                <td className="py-3 pr-4 whitespace-nowrap">
                  {item.submissionsCount}/{item.totalStudents}
                </td>
                <td
                  className={`py-3 whitespace-nowrap ${
                    item.status === 'Publié'
                      ? 'text-light-success dark:text-dark-success'
                      : 'text-light-tertiary dark:text-dark-tertiary'
                  }`}
                >
                  {item.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Automated Correction Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-headline text-[17px] font-semibold">
                  Prévisualisation du corrigé paramétré ({title})
                </h2>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  Exemples de tirages uniques avec moment fléchissant maximal M_max = q₀·L² / 8 et tolérance {tolerance}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-[12px] tabular-nums">
                <thead>
                  <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <th className="py-2 pr-3">Étudiant</th>
                    <th className="py-2 pr-3">L (m)</th>
                    <th className="py-2 pr-3">q₀ (kN/m)</th>
                    <th className="py-2 pr-3">Profilé</th>
                    <th className="py-2 pr-3">I_y (cm⁴)</th>
                    <th className="py-2 text-right">M_max (kN·m)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
                  {variants.map((v) => (
                    <tr key={v.studentId}>
                      <td className="py-2.5 pr-3 text-light-primary dark:text-dark-primary">{v.studentId}</td>
                      <td className="py-2.5 pr-3">{v.lengthM.toFixed(2)}</td>
                      <td className="py-2.5 pr-3">{v.loadKnM.toFixed(1)}</td>
                      <td className="py-2.5 pr-3">{v.profile}</td>
                      <td className="py-2.5 pr-3">{v.inertiaCm4}</td>
                      <td className="py-2.5 text-right text-light-success dark:text-dark-success font-semibold">
                        {v.maxMomentKnM.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setVariantsSeed((s) => s + 137)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retirer les variables</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-medium cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Rapports Pédagogiques & Statistiques                                    */
/* -------------------------------------------------------------------------- */
interface PedagogicalReportsProps {
  onNotify: NotifyFn;
  isDark: boolean;
}

export const PedagogicalReportsView: React.FC<PedagogicalReportsProps> = ({
  onNotify,
  isDark,
}) => {
  const [cohort, setCohort] = useState<'all' | 'ingGc3' | 'l3Meca'>('all');

  const toneColor = (tone: string) => {
    if (tone === 'error') return isDark ? '#FFB4AB' : '#BA1A1A';
    if (tone === 'tertiary') return isDark ? '#FFB690' : '#994100';
    if (tone === 'success') return isDark ? '#6EE7B7' : '#0D7A48';
    return isDark ? '#93CCFF' : '#006194';
  };

  const chartData = GRADE_DISTRIBUTION.map((b) => ({
    range: b.range,
    count: b[cohort],
    tone: b.tone,
  }));

  const stats = useMemo(() => {
    const total = chartData.reduce((acc, d) => acc + d.count, 0);
    const passing = chartData.filter((d) => !['<8', '8–10'].includes(d.range)).reduce((acc, d) => acc + d.count, 0);
    const rate = total > 0 ? Math.round((passing / total) * 100) : 0;
    const mean = cohort === 'ingGc3' ? '13.8' : cohort === 'l3Meca' ? '13.1' : '13.4';
    return { total, passing, rate, mean };
  }, [chartData, cohort]);

  const handleExport = () => {
    const header = 'Tranche,Effectif';
    const rows = chartData.map((d) => `${d.range},${d.count}`);
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport_pedagogique_s7_${cohort}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Statistiques pédagogiques exportées en CSV');
  };

  const competencies = [
    { label: 'Modélisation éléments finis (CTI-C1)', score: 86 },
    { label: 'Vérification normative Eurocode 3/7 (CTI-C2)', score: 79 },
    { label: 'Analyse de sensibilité & reproductibilité (CTI-C3)', score: 91 },
    { label: 'Rédaction scientifique & unités SI (CTI-C4)', score: 84 },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
          {[
            { id: 'all' as const, label: 'Toutes cohortes (95)' },
            { id: 'ingGc3' as const, label: 'ING-GC3 (42)' },
            { id: 'l3Meca' as const, label: 'L3-MECA (53)' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCohort(opt.id)}
              className={`px-3 py-1 rounded text-[12px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                cohort === opt.id
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-[12px] font-medium cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exporter CSV</span>
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono tabular-nums">
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Moyenne de cohorte</div>
          <div className="font-headline text-[22px] font-semibold text-light-primary dark:text-dark-primary mt-1">
            {stats.mean} / 20
          </div>
        </div>
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Taux de validation (≥ 10)</div>
          <div className="font-headline text-[22px] font-semibold text-light-success dark:text-dark-success mt-1">
            {stats.rate} %
          </div>
        </div>
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Effectif évalué</div>
          <div className="font-headline text-[22px] font-semibold mt-1">{stats.total} étudiants</div>
        </div>
      </div>

      {/* Histogram Card matching Stitch */}
      <section className="p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <h1 className="font-headline text-[17px] font-semibold">
          Distribution des notes &amp; Compétences (Semestre S7)
        </h1>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#283044' : '#DCE2F0'} />
              <XAxis dataKey="range" stroke={isDark ? '#BFC7D2' : '#3F4850'} fontSize={12} />
              <YAxis stroke={isDark ? '#BFC7D2' : '#3F4850'} fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#171F33' : '#FFFFFF',
                  border: `1px solid ${isDark ? '#283044' : '#DCE2F0'}`,
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              />
              <Bar dataKey="count" name="Étudiants" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={toneColor(entry.tone)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Competency Attainment */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
        <h2 className="font-headline text-[16px] font-semibold">
          Validation des acquis CTI
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {competencies.map((comp) => (
            <div key={comp.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <span>{comp.label}</span>
                <span className="font-mono text-[12px] tabular-nums text-light-success dark:text-dark-success">
                  {comp.score} %
                </span>
              </div>
              <div className="h-2 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary dark:bg-dark-primary"
                  style={{ width: `${comp.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
