import React, { useState } from 'react';
import { CheckCheck, Trash2, X, MailOpen, Mail } from 'lucide-react';
import { NotificationCategory, NotificationItem, ViewId } from '../../types/structuralab';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onToggleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
  onNavigate: (view: ViewId, refId?: string) => void;
}

const FILTER_TABS: { id: 'all' | 'unread' | NotificationCategory; label: string }[] = [
  { id: 'all', label: 'Toutes' },
  { id: 'unread', label: 'Non lues' },
  { id: 'solver', label: 'Solveurs' },
  { id: 'pedagogy', label: 'Pédagogie' },
  { id: 'validation', label: 'Validation' },
  { id: 'system', label: 'Système' },
];

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onToggleRead,
  onMarkAllRead,
  onDelete,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | NotificationCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.category === filter;
  });

  const selected = notifications.find((n) => n.id === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filtrer les notifications"
          className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded text-[12px] font-label font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
                {tab.id === 'unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high disabled:opacity-45 font-label text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tout marquer comme lu</span>
        </button>
      </div>

      {/* Notification Cards (faithful Stitch horizontal row style) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className={`${selected ? 'xl:col-span-7' : 'xl:col-span-12'} flex flex-col gap-3`}>
          {filtered.length === 0 ? (
            <div className="p-8 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center">
              <p className="font-title text-[14px] font-semibold">Aucune notification dans cette catégorie</p>
              <p className="mt-1 text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Modifiez le filtre pour afficher les autres événements scientifiques.
              </p>
            </div>
          ) : (
            filtered.map((n) => {
              const isSelected = selected?.id === n.id;
              return (
                <article
                  key={n.id}
                  onClick={() => {
                    setSelectedId(n.id);
                    if (!n.read) onToggleRead(n.id);
                  }}
                  className={`p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? 'border-light-primary dark:border-dark-primary'
                      : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50 dark:hover:border-dark-primary/50'
                  } ${n.read ? 'opacity-85' : ''}`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
                      <span
                        className={
                          n.severity === 'success'
                            ? 'text-light-success dark:text-dark-success'
                            : n.severity === 'warning'
                            ? 'text-light-tertiary dark:text-dark-tertiary'
                            : n.severity === 'error'
                            ? 'text-light-error dark:text-dark-error'
                            : 'text-light-primary dark:text-dark-primary'
                        }
                      >
                        {n.sourceLabel} · {n.timestampLabel}
                      </span>
                      {!n.read && (
                        <>
                          <span aria-hidden="true" className="text-light-outline-variant dark:text-dark-outline-variant">·</span>
                          <span className="text-light-primary dark:text-dark-primary font-semibold">Non lue</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 font-title text-[14px] font-semibold leading-snug">
                      {n.title}
                    </h2>
                    <p className="mt-1 text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {n.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(n.targetView, n.targetRefId);
                      }}
                      className="text-light-primary dark:text-dark-primary font-label text-[12.5px] font-medium hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Voir →
                    </button>
                    <button
                      type="button"
                      aria-label={n.read ? 'Marquer comme non lue' : 'Marquer comme lue'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleRead(n.id);
                      }}
                      className="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
                    >
                      {n.read ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      aria-label="Supprimer la notification"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (selectedId === n.id) setSelectedId(null);
                        onDelete(n.id);
                      }}
                      className="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Detail Inspector Panel */}
        {selected && (
          <aside className="xl:col-span-5 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 sticky top-20">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <div className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
                  {selected.id} · {selected.sourceLabel}
                </div>
                <h3 className="mt-1 font-headline text-[16px] font-semibold leading-snug">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Fermer le détail"
                onClick={() => setSelectedId(null)}
                className="p-1 rounded hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {selected.details}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => onNavigate(selected.targetView, selected.targetRefId)}
                className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12.5px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                Ouvrir le module associé →
              </button>
              <button
                type="button"
                onClick={() => onToggleRead(selected.id)}
                className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12.5px] font-medium whitespace-nowrap cursor-pointer"
              >
                {selected.read ? 'Marquer non lue' : 'Marquer lue'}
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
