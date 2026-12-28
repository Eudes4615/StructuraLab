import React, { useState, useEffect } from 'react';
import { RotateCcw, Save, User } from 'lucide-react';
import { UserProfile } from '../../types/structuralab';
import { formatMetricValue } from '../../utils/scientific';
import avatarElena from '../../assets/images/avatar_elena_vance_1798419682081.jpg';

interface ProfileViewProps {
  profile: UserProfile;
  onSaveProfile: (next: UserProfile) => void;
  onResetProfile: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onSaveProfile,
  onResetProfile,
}) => {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(profile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Main 2-column grid matching Stitch HTML layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Identité & Affiliation */}
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-headline text-[17px] font-semibold">Identité &amp; Affiliation</h1>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Profil chercheur
            </span>
          </div>

          <div className="flex items-center gap-4 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
            {!avatarError ? (
              <img
                src={avatarElena}
                alt={`Portrait de ${draft.fullName}`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-16 h-16 rounded-lg object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center shrink-0">
                <User className="w-7 h-7 text-light-primary dark:text-dark-primary" />
              </div>
            )}
            <div className="min-w-0">
              <div className="font-headline text-[16px] font-semibold truncate">{draft.fullName}</div>
              <div className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {draft.role}
              </div>
              <div className="font-mono text-[11px] text-light-primary dark:text-dark-primary mt-0.5 truncate">
                ORCID {draft.orcid}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Nom complet
              </span>
              <input
                type="text"
                value={draft.fullName}
                onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-[13px] focus:outline-2"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ORCID
              </span>
              <input
                type="text"
                value={draft.orcid}
                onChange={(e) => setDraft({ ...draft, orcid: e.target.value })}
                className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] tabular-nums focus:outline-2"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Institution
                </span>
                <input
                  type="text"
                  value={draft.institution}
                  onChange={(e) => setDraft({ ...draft, institution: e.target.value })}
                  className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-[13px] focus:outline-2"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Courriel institutionnel
                </span>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] focus:outline-2"
                />
              </label>
            </div>
          </div>
        </section>

        {/* Conventions numériques & Unités */}
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-[17px] font-semibold">
              Conventions numériques &amp; Unités
            </h2>
            <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
              Appliqué partout
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Système d&apos;unités
              </span>
              <select
                value={draft.unitSystem}
                onChange={(e) =>
                  setDraft({ ...draft, unitSystem: e.target.value as UserProfile['unitSystem'] })
                }
                className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] focus:outline-2"
              >
                <option value="si_strict">SI Strict (m, kg, s, N, Pa)</option>
                <option value="si_engineer">SI Ingénieur (mm, kN, MPa)</option>
              </select>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Précision d&apos;affichage
                </span>
                <select
                  value={draft.significantDigits}
                  onChange={(e) =>
                    setDraft({ ...draft, significantDigits: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] tabular-nums focus:outline-2"
                >
                  <option value={3}>3 chiffres significatifs (tabular-nums)</option>
                  <option value={4}>4 chiffres significatifs (tabular-nums)</option>
                  <option value={5}>5 chiffres significatifs (tabular-nums)</option>
                  <option value={6}>6 chiffres significatifs (tabular-nums)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Format d&apos;export par défaut
                </span>
                <select
                  value={draft.exportFormat}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      exportFormat: e.target.value as UserProfile['exportFormat'],
                    })
                  }
                  className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] focus:outline-2"
                >
                  <option value="VTK (.vtu)">VTK (.vtu)</option>
                  <option value="LaTeX IMRaD (.tex)">LaTeX IMRaD (.tex)</option>
                  <option value="HDF5 (.h5)">HDF5 (.h5)</option>
                  <option value="CSV (.csv)">CSV (.csv)</option>
                </select>
              </label>
            </div>

            {/* Live Unit Preview Strip */}
            <div className="mt-1 p-3.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
                Aperçu en temps réel des conversions
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono text-[12px] tabular-nums">
                <div>
                  <span className="block text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Contrainte LE10
                  </span>
                  <span className="font-semibold text-light-primary dark:text-dark-primary">
                    {formatMetricValue(-5380000, 'stress', draft.unitSystem, draft.significantDigits)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Tirant Bélanger
                  </span>
                  <span className="font-semibold">
                    {formatMetricValue(1.842, 'length', draft.unitSystem, draft.significantDigits)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Charge axiale
                  </span>
                  <span className="font-semibold">
                    {formatMetricValue(24500, 'force', draft.unitSystem, draft.significantDigits)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Second Row: Solver defaults + Notification Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <h2 className="font-headline text-[16px] font-semibold">Paramètres solveurs par défaut</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1 sm:col-span-3">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Solveur principal
              </span>
              <select
                value={draft.defaultSolver}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    defaultSolver: e.target.value as UserProfile['defaultSolver'],
                  })
                }
                className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px]"
              >
                <option value="PETSc GMRES">PETSc GMRES</option>
                <option value="MUMPS Direct">MUMPS Direct</option>
                <option value="CG Precond. ICC">CG Precond. ICC</option>
                <option value="Newton-Raphson">Newton-Raphson</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tolérance relative
              </span>
              <input
                type="text"
                value={draft.defaultTolerance}
                onChange={(e) => setDraft({ ...draft, defaultTolerance: e.target.value })}
                className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Itérations max
              </span>
              <input
                type="number"
                min={10}
                max={5000}
                value={draft.maxIterations}
                onChange={(e) => setDraft({ ...draft, maxIterations: Number(e.target.value) })}
                className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] tabular-nums"
              />
            </label>
          </div>
        </section>

        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <h2 className="font-headline text-[16px] font-semibold">Préférences d&apos;alertes &amp; archivage</h2>
          {[
            {
              key: 'notifySolverDone' as const,
              label: 'Alerter en fin de résolution PETSc / GMRES',
            },
            {
              key: 'notifyPedagogyAlerts' as const,
              label: 'Recevoir les alertes de cohorte pédagogique (ING-GC3)',
            },
            {
              key: 'notifyValidationFail' as const,
              label: 'Signaler immédiatement tout écart V&V hors tolérance',
            },
            {
              key: 'autoArchiveRuns' as const,
              label: 'Archiver automatiquement les empreintes SHA-256',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-light-outline-variant/60 dark:border-dark-outline-variant/60 cursor-pointer"
            >
              <span className="text-[13px]">{item.label}</span>
              <input
                type="checkbox"
                checked={draft[item.key]}
                onChange={(e) => setDraft({ ...draft, [item.key]: e.target.checked })}
                className="w-4 h-4 rounded accent-light-primary dark:accent-dark-primary cursor-pointer"
              />
            </label>
          ))}
        </section>
      </div>

      {/* Save Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
        <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {isDirty ? 'Modifications non enregistrées' : 'Toutes les préférences sont sauvegardées localement'}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onResetProfile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-[13px] font-medium whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Enregistrer</span>
          </button>
        </div>
      </div>
    </form>
  );
};
