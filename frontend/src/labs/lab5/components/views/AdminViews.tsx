import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Download,
  RefreshCw,
  Search,
  Settings2,
  ShieldAlert,
  UserPlus,
  X,
} from 'lucide-react';
import {
  DeptQuota,
  SystemLogEntry,
  PlatformUser,
  PluginExtension,
  ScientificEngine,
  SoftwareLicense,
  AIPolicyItem,
  AIAuditEntry,
} from '../../types';
import { CLUSTER_NODES, TELEMETRY_DATA } from '../../data/seedData';

interface NotifyFn {
  (text: string, tone?: 'success' | 'info'): void;
}

/* -------------------------------------------------------------------------- */
/* 1. Administration de la Plateforme                                         */
/* -------------------------------------------------------------------------- */
interface PlatformAdminProps {
  quotas: DeptQuota[];
  logs: SystemLogEntry[];
}

export const PlatformAdminView: React.FC<PlatformAdminProps> = ({ quotas, logs }) => {
  const [logFilter, setLogFilter] = useState<'ALL' | 'INFO' | 'AUDIT' | 'ALERTE'>('ALL');
  const filteredLogs = useMemo(
    () => (logFilter === 'ALL' ? logs : logs.filter((l) => l.level === logFilter)),
    [logs, logFilter]
  );

  return (
    <div className="flex flex-col gap-5">
      {/* KPIs matching Stitch exact numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Disponibilité (30j)
          </div>
          <div className="font-headline text-[22px] font-semibold text-light-success dark:text-dark-success mt-1">
            99.98 %
          </div>
        </div>
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Nœuds de calcul
          </div>
          <div className="font-headline text-[22px] font-semibold text-light-primary dark:text-dark-primary mt-1">
            12 / 12
          </div>
        </div>
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Stockage scientifique
          </div>
          <div className="font-headline text-[22px] font-semibold mt-1">
            1.4 / 4.0 To
          </div>
        </div>
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Utilisateurs actifs
          </div>
          <div className="font-headline text-[22px] font-semibold mt-1">486</div>
        </div>
      </div>

      {/* Quotas par département */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <h1 className="font-headline text-[17px] font-semibold">
          Quotas par département &amp; Journaux système
        </h1>

        <div className="flex flex-col gap-3 font-mono text-[12px] tabular-nums">
          {quotas.map((q) => {
            const pct = Math.round((q.usedGb / q.limitGb) * 100);
            const limitLabel = q.limitGb >= 1000 ? `${q.limitGb / 1000} To` : `${q.limitGb} Go`;
            return (
              <div
                key={q.id}
                className="p-3.5 rounded bg-light-surface-container dark:bg-dark-surface-container flex flex-col gap-2"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-body font-medium text-[13px]">{q.name}</span>
                  <span
                    className={
                      q.code === 'LMM'
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-success dark:text-dark-success'
                    }
                  >
                    {q.usedGb} Go / {limitLabel} · {q.status}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      q.code === 'LMM'
                        ? 'bg-light-primary dark:bg-dark-primary'
                        : 'bg-light-success dark:bg-dark-success'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* System Logs */}
        <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-[14px] font-semibold">Événements récents</h2>
            <div className="flex items-center gap-1 p-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container">
              {(['ALL', 'INFO', 'AUDIT', 'ALERTE'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLogFilter(lvl)}
                  className={`px-2.5 py-0.5 rounded text-[11px] font-mono cursor-pointer ${
                    logFilter === lvl
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {lvl === 'ALL' ? 'Tous' : lvl}
                </button>
              ))}
            </div>
          </div>
          <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant font-mono text-[12px]">
            {filteredLogs.map((log) => (
              <div key={log.id} className="py-2 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                  {log.timestamp}
                </span>
                <span
                  className={`shrink-0 w-14 font-semibold ${
                    log.level === 'ALERTE'
                      ? 'text-light-tertiary dark:text-dark-tertiary'
                      : log.level === 'AUDIT'
                      ? 'text-light-secondary dark:text-dark-secondary'
                      : 'text-light-primary dark:text-dark-primary'
                  }`}
                >
                  {log.level}
                </span>
                <span className="shrink-0 w-24 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {log.service}
                </span>
                <span className="font-body text-[13px]">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Gestion des Utilisateurs et Rôles (RBAC)                                */
/* -------------------------------------------------------------------------- */
interface UsersRolesProps {
  users: PlatformUser[];
  onAddUser: (user: PlatformUser) => void;
  onNotify: NotifyFn;
}

export const UsersRolesView: React.FC<UsersRolesProps> = ({ users, onAddUser, onNotify }) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<PlatformUser['role']>('Chercheur / Enseignant');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onAddUser({
      id: `u-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      role,
      labs: role.startsWith('Étudiant') ? '01, 02, 03' : '01–09 (Complet)',
      auth: role.startsWith('Étudiant') ? 'SSO' : 'SSO + MFA',
      status: 'Actif',
      lastSeen: 'Invité à l’instant',
    });
    onNotify(`Invitation SSO envoyée à ${name.trim()}`);
    setName('');
    setEmail('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher utilisateur, rôle…"
            className="w-full pl-8 pr-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px]"
          />
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium cursor-pointer w-fit whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4" />
          <span>Inviter un utilisateur</span>
        </button>
      </div>

      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <h1 className="font-headline text-[17px] font-semibold mb-4">
          Comptes &amp; Matrice de permissions
        </h1>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4">Utilisateur</th>
              <th className="py-2 pr-4">Rôle RBAC</th>
              <th className="py-2 pr-4">Laboratoires</th>
              <th className="py-2 pr-4">Auth</th>
              <th className="py-2">Activité</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60 transition-colors">
                <td className="py-3 pr-4 font-body">
                  <div className="font-medium text-[13px]">{user.name}</div>
                  <div className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {user.email}
                  </div>
                </td>
                <td
                  className={`py-3 pr-4 whitespace-nowrap ${
                    user.role.startsWith('Étudiant')
                      ? ''
                      : 'text-light-primary dark:text-dark-primary'
                  }`}
                >
                  {user.role}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap">{user.labs}</td>
                <td
                  className={`py-3 pr-4 whitespace-nowrap ${
                    user.auth.includes('MFA') ? 'text-light-success dark:text-dark-success' : ''
                  }`}
                >
                  {user.auth}
                </td>
                <td className="py-3 whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {user.lastSeen}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleInvite}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[17px] font-semibold">Inviter un compte SSO</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">Nom complet</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Dr. Julien Mercier"
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">Email institutionnel</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="julien.mercier@structuralab.fr"
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">Rôle RBAC</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as PlatformUser['role'])}
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
              >
                <option value="Chercheur / Enseignant">Chercheur / Enseignant</option>
                <option value="Administrateur Labo">Administrateur Labo</option>
                <option value="Ingénieur Calcul">Ingénieur Calcul</option>
                <option value="Étudiant ING-GC3">Étudiant ING-GC3</option>
                <option value="Étudiant L3-MECA">Étudiant L3-MECA</option>
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-3.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[13px] cursor-pointer">
                Annuler
              </button>
              <button type="submit" className="px-3.5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium cursor-pointer">
                Envoyer l’invitation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Centre des Plugins & Extensions Scientifiques                           */
/* -------------------------------------------------------------------------- */
interface PluginsCenterProps {
  plugins: PluginExtension[];
  onTogglePlugin: (id: string) => void;
}

export const PluginsCenterView: React.FC<PluginsCenterProps> = ({ plugins, onTogglePlugin }) => {
  const [selected, setSelected] = useState<PluginExtension | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plugins.map((plugin) => (
          <article
            key={plugin.id}
            className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[12px]">
              <span className="text-light-primary dark:text-dark-primary">
                {plugin.version} · {plugin.signature}
              </span>
              <span
                className={
                  plugin.enabled
                    ? 'text-light-success dark:text-dark-success'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }
              >
                {plugin.enabled ? 'Actif' : 'Désactivé'}
              </span>
            </div>

            <h2 className="font-headline text-[17px] font-semibold">{plugin.name}</h2>

            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {plugin.description}
            </p>

            <div className="flex items-center justify-between gap-3 pt-3 mt-auto border-t border-light-outline-variant/60 dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setSelected(plugin)}
                className="inline-flex items-center gap-1.5 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary cursor-pointer"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Bac à sable ({plugin.memoryLimitMb} Mo)</span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={plugin.enabled}
                onClick={() => onTogglePlugin(plugin.id)}
                className={`px-3 py-1 rounded text-[12px] font-medium border transition-colors cursor-pointer ${
                  plugin.enabled
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {plugin.enabled ? 'Désactiver' : 'Activer'}
              </button>
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
                  {selected.version} · {selected.category}
                </div>
                <h2 className="font-headline text-[16px] font-semibold mt-0.5">{selected.name}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-[12px]">
              <div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Isolation</div>
                <div>{selected.sandbox}</div>
              </div>
              <div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Quota RAM</div>
                <div>{selected.memoryLimitMb} Mo</div>
              </div>
              <div className="col-span-2">
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Mainteneur</div>
                <div className="font-body">{selected.maintainer}</div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelected(null)}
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
/* 4. Gestion des Moteurs Scientifiques                                       */
/* -------------------------------------------------------------------------- */
interface ScientificEnginesProps {
  engines: ScientificEngine[];
  onUpdateWorkers: (id: string, delta: number) => void;
  onNotify: NotifyFn;
}

export const ScientificEnginesView: React.FC<ScientificEnginesProps> = ({
  engines,
  onUpdateWorkers,
  onNotify,
}) => {
  const [testingId, setTestingId] = useState<string | null>(null);

  const handleDiagnostic = (eng: ScientificEngine) => {
    setTestingId(eng.id);
    setTimeout(() => {
      setTestingId(null);
      onNotify(`${eng.name} ${eng.version} opérationnel (latence ${eng.latencyMs} ms)`);
    }, 450);
  };

  return (
    <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h1 className="font-headline text-[17px] font-semibold">
          Noyaux numériques &amp; Allocation matériel
        </h1>
        <span className="font-mono text-[12px] text-light-success dark:text-dark-success">
          {engines.length} moteurs déterministes en ligne
        </span>
      </div>

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <th className="py-2 pr-4">Moteur</th>
            <th className="py-2 pr-4">Version</th>
            <th className="py-2 pr-4">Domaine</th>
            <th className="py-2 pr-4">Travailleurs</th>
            <th className="py-2 pr-4">État</th>
            <th className="py-2 text-right">Diagnostic</th>
          </tr>
        </thead>
        <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
          {engines.map((eng) => (
            <tr key={eng.id}>
              <td className="py-3 pr-4 font-semibold whitespace-nowrap">{eng.name}</td>
              <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {eng.version}
              </td>
              <td className="py-3 pr-4 font-body text-[13px] min-w-[180px]">{eng.domain}</td>
              <td className="py-3 pr-4 whitespace-nowrap">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateWorkers(eng.id, -2)}
                    disabled={eng.workers <= 2}
                    className="w-6 h-6 rounded border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40 cursor-pointer"
                    aria-label={`Réduire les travailleurs pour ${eng.name}`}
                  >
                    −
                  </button>
                  <span className="w-8 text-center">{eng.workers}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateWorkers(eng.id, 2)}
                    disabled={eng.workers >= eng.maxWorkers}
                    className="w-6 h-6 rounded border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40 cursor-pointer"
                    aria-label={`Augmenter les travailleurs pour ${eng.name}`}
                  >
                    +
                  </button>
                </div>
              </td>
              <td className="py-3 pr-4 text-light-success dark:text-dark-success whitespace-nowrap">
                {eng.allocation}
              </td>
              <td className="py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleDiagnostic(eng)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary text-[11px] font-label cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${testingId === eng.id ? 'animate-spin' : ''}`} />
                  <span>Tester</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Gestion des Sources et Licences                                         */
/* -------------------------------------------------------------------------- */
interface SourcesLicensesProps {
  licenses: SoftwareLicense[];
  onNotify: NotifyFn;
}

export const SourcesLicensesView: React.FC<SourcesLicensesProps> = ({ licenses, onNotify }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return licenses;
    return licenses.filter(
      (l) => l.component.toLowerCase().includes(q) || l.license.toLowerCase().includes(q)
    );
  }, [licenses, query]);

  const handleExportSpdx = () => {
    const payload = {
      spdxVersion: 'SPDX-2.3',
      name: 'StructuraLab-Inventory-2026',
      packages: licenses.map((l) => ({
        name: l.component,
        licenseDeclared: l.license,
        compliance: l.compliance,
        verifiedAt: l.verifiedAt,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'structuralab_spdx_inventory.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Manifeste SPDX JSON téléchargé');
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer composant, licence…"
            className="w-full pl-8 pr-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px]"
          />
        </div>
        <button
          type="button"
          onClick={handleExportSpdx}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-[12px] font-medium cursor-pointer w-fit"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export SPDX JSON</span>
        </button>
      </div>

      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <h1 className="font-headline text-[17px] font-semibold mb-4">
          Inventaire des licences logicielles &amp; Référentiels normatifs
        </h1>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4">Composant / Source</th>
              <th className="py-2 pr-4">Catégorie</th>
              <th className="py-2 pr-4">Licence</th>
              <th className="py-2">Conformité</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
            {filtered.map((lic) => (
              <tr key={lic.id}>
                <td className="py-3 pr-4">
                  <div className="font-semibold">{lic.component}</div>
                  <div className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    {lic.notes}
                  </div>
                </td>
                <td className="py-3 pr-4 font-body text-[12px] whitespace-nowrap">{lic.category}</td>
                <td className="py-3 pr-4 whitespace-nowrap">{lic.license}</td>
                <td className="py-3 text-light-success dark:text-dark-success whitespace-nowrap">
                  {lic.compliance}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Observabilité & Monitoring Télémétrique                                 */
/* -------------------------------------------------------------------------- */
interface ObservabilityProps {
  isDark: boolean;
}

export const ObservabilityView: React.FC<ObservabilityProps> = ({ isDark }) => {
  const [range, setRange] = useState<'1h' | '6h' | '24h' | '7j'>('24h');
  const data = TELEMETRY_DATA[range];
  const primaryColor = isDark ? '#93CCFF' : '#006194';
  const secondaryColor = isDark ? '#D0BCFF' : '#6B38D4';
  const gridColor = isDark ? '#283044' : '#DCE2F0';
  const textColor = isDark ? '#BFC7D2' : '#3F4850';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant w-fit">
        {(['1h', '6h', '24h', '7j'] as const).map((tf) => (
          <button
            key={tf}
            type="button"
            onClick={() => setRange(tf)}
            className={`px-3 py-1 rounded font-mono text-[12px] font-medium cursor-pointer transition-colors ${
              range === tf
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Main Chart Card matching Stitch */}
      <section className="p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex flex-wrap justify-between gap-2">
          <h1 className="font-headline text-[17px] font-semibold">
            Latence p95 des solveurs &amp; Charge CPU MPI ({range})
          </h1>
          <span className="font-mono text-[12px] text-light-success dark:text-dark-success tabular-nums">
            p95 = 142 ms
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="time" stroke={textColor} fontSize={11} />
              <YAxis stroke={textColor} fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#171F33' : '#FFFFFF',
                  border: `1px solid ${gridColor}`,
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                type="monotone"
                dataKey="p95Ms"
                name="Latence p95 (ms)"
                stroke={primaryColor}
                fill={primaryColor}
                fillOpacity={0.18}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="cpuPct"
                name="Charge CPU MPI (%)"
                stroke={secondaryColor}
                fill={secondaryColor}
                fillOpacity={0.12}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Nodes Table */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <h2 className="font-headline text-[16px] font-semibold mb-3">
          Santé des nœuds du cluster
        </h2>
        <table className="w-full text-left border-collapse font-mono text-[12px] tabular-nums">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4">Nœud</th>
              <th className="py-2 pr-4">Rôle</th>
              <th className="py-2 pr-4">CPU</th>
              <th className="py-2 pr-4">Mémoire</th>
              <th className="py-2 pr-4">Jobs actifs</th>
              <th className="py-2">État</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
            {CLUSTER_NODES.map((node) => (
              <tr key={node.id}>
                <td className="py-3 pr-4 font-semibold">{node.name}</td>
                <td className="py-3 pr-4 font-body text-[13px]">{node.role}</td>
                <td className="py-3 pr-4">{node.cpuLoad} %</td>
                <td className="py-3 pr-4">{node.memUsedPct} %</td>
                <td className="py-3 pr-4">{node.jobsActive}</td>
                <td
                  className={
                    node.status === 'Nominal'
                      ? 'py-3 text-light-success dark:text-dark-success'
                      : 'py-3 text-light-tertiary dark:text-dark-tertiary'
                  }
                >
                  {node.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. Sécurité et Gouvernance IA                                              */
/* -------------------------------------------------------------------------- */
interface AIGovernanceProps {
  policies: AIPolicyItem[];
  onTogglePolicy: (id: string) => void;
  auditEntries: AIAuditEntry[];
}

export const AIGovernanceView: React.FC<AIGovernanceProps> = ({
  policies,
  onTogglePolicy,
  auditEntries,
}) => {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Signature Purple Highlight Card matching Stitch */}
        <section className="p-5 rounded-lg bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-secondary dark:border-dark-secondary flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <h1 className="font-headline text-[18px] font-semibold">
              Séparation Déterministe vs IA
            </h1>
          </div>
          <p className="text-[13px] leading-relaxed opacity-95">
            Tout résultat numérique affiché comme validé provient exclusivement des solveurs déterministes (PETSc, OpenSees, Pinocchio). Le Tuteur IA (violet) ne modifie jamais les matrices ni les résultats certifiés.
          </p>
          <div className="mt-auto pt-3 border-t border-white/20 font-mono text-[12px] flex flex-wrap gap-x-6 gap-y-1">
            <span>Isolation : Stricte</span>
            <span>Garde-fous actifs : {policies.filter((p) => p.enabled).length}/{policies.length}</span>
          </div>
        </section>

        {/* Policies Controls */}
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <h2 className="font-headline text-[17px] font-semibold">Politiques actives</h2>
          <div className="flex flex-col gap-2">
            {policies.map((pol) => (
              <div
                key={pol.id}
                className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[12px] font-medium">{pol.label}</div>
                  <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    {pol.description}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={pol.enabled}
                  onClick={() => onTogglePolicy(pol.id)}
                  className={`px-3 py-1 rounded font-mono text-[11px] font-medium shrink-0 cursor-pointer transition-colors ${
                    pol.enabled
                      ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                      : 'bg-light-surface-container-highest dark:bg-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {pol.enabled ? 'Activé' : 'Désactivé'}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Immutable Audit Trail */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <h2 className="font-headline text-[16px] font-semibold mb-3">
          Journal immuable d’audit IA
        </h2>
        <table className="w-full text-left border-collapse font-mono text-[12px] tabular-nums">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4">Horodatage</th>
              <th className="py-2 pr-4">Acteur</th>
              <th className="py-2 pr-4">Contexte</th>
              <th className="py-2 pr-4">Action</th>
              <th className="py-2">Hash</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
            {auditEntries.map((entry) => (
              <tr key={entry.id}>
                <td className="py-3 pr-4 whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {entry.timestamp}
                </td>
                <td className="py-3 pr-4 font-body text-[13px] whitespace-nowrap">{entry.actor}</td>
                <td className="py-3 pr-4 whitespace-nowrap">{entry.context}</td>
                <td className="py-3 pr-4 font-body text-[12px] min-w-[200px]">{entry.action}</td>
                <td className="py-3 text-light-secondary dark:text-dark-secondary whitespace-nowrap">
                  {entry.hash}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
