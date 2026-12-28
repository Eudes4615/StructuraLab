import React, { useRef, useState } from 'react';
import { Download, FileUp, Plus, FileCode2, Trash2 } from 'lucide-react';
import {
  ExperimentRun,
  ExportRecord,
  ImportRecord,
  UserProfile,
} from '../../types/structuralab';
import {
  buildExportContent,
  formatBytes,
  triggerFileDownload,
} from '../../utils/scientific';

interface ImportExportViewProps {
  imports: ImportRecord[];
  exports: ExportRecord[];
  experiments: ExperimentRun[];
  profile: UserProfile;
  onAddImport: (record: ImportRecord) => void;
  onDeleteImport: (id: string) => void;
  onAddExport: (record: ExportRecord) => void;
  onNotify: (message: string, tone?: 'success' | 'warning' | 'info') => void;
}

const SUPPORTED_FORMATS = ['.msh', '.step', '.iges', '.inp', '.csv', '.json'] as const;

export const ImportExportView: React.FC<ImportExportViewProps> = ({
  imports,
  exports,
  experiments,
  profile,
  onAddImport,
  onDeleteImport,
  onAddExport,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [previewImportId, setPreviewImportId] = useState<string | null>(imports[0]?.id ?? null);
  const [selectedRunId, setSelectedRunId] = useState(experiments[0]?.id ?? '');
  const [exportFormat, setExportFormat] = useState<'vtu' | 'tex' | 'csv' | 'json'>('vtu');

  const processFile = (file: File) => {
    const ext = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
    const validExt = (SUPPORTED_FORMATS as readonly string[]).includes(ext)
      ? (ext as ImportRecord['format'])
      : '.csv';

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const previewText = text.slice(0, 420) || `[Fichier binaire / ${file.name}]`;
      const isSupported = (SUPPORTED_FORMATS as readonly string[]).includes(ext);

      const newRecord: ImportRecord = {
        id: `IMP-${Math.floor(110 + Math.random() * 880)}`,
        filename: file.name,
        format: validExt,
        sizeBytes: file.size,
        importedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        // Seul un extrait (4 Ko) est lu côté client : aucune géométrie
        // STEP/IGES/Gmsh n'est interprétée. Le fichier est donc marqué
        // « Reçu — non validé », jamais « Validé » sur la seule extension.
        status: isSupported ? 'Reçu — non validé' : 'Avertissement',
        previewText,
        notes: isSupported
          ? `Extension ${validExt} reconnue ; seul un extrait texte a été lu, aucune interprétation de géométrie.`
          : `Extension ${ext} non reconnue ; extrait texte générique uniquement.`,
      };
      onAddImport(newRecord);
      setPreviewImportId(newRecord.id);
      onNotify(`Fichier ${file.name} reçu (extrait lu, non validé comme géométrie).`, 'info');
    };
    reader.readAsText(file.slice(0, 4096));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) processFile(f);
  };

  const handleDownloadExport = (exp: ExportRecord) => {
    const sourceRun = experiments.find((r) => r.id === exp.sourceRunId) ?? experiments[0];
    if (!sourceRun) return;
    const { content, mime } = buildExportContent(
      exp.contentGenerator,
      sourceRun,
      profile.unitSystem
    );
    triggerFileDownload(exp.filename, content, mime);
    onNotify(`Téléchargement de ${exp.filename} lancé.`, 'success');
  };

  const handleGenerateExport = (e: React.FormEvent) => {
    e.preventDefault();
    const run = experiments.find((r) => r.id === selectedRunId) ?? experiments[0];
    if (!run) return;
    const { content, mime, ext } = buildExportContent(exportFormat, run, profile.unitSystem);
    const filename = `${run.id.toLowerCase()}_${ext === 'tex' ? 'imrad' : 'export'}.${ext}`;
    const sizeKb = Math.max(1, Math.round((new Blob([content]).size / 1024) * 10) / 10);

    const record: ExportRecord = {
      id: `EXPF-${Math.floor(215 + Math.random() * 780)}`,
      filename,
      format: exportFormat,
      sizeLabel: `${sizeKb} Ko`,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Prêt',
      sourceRunId: run.id,
      description: `Généré à partir de ${run.id} (${run.labName}).`,
      contentGenerator: exportFormat,
    };

    onAddExport(record);
    triggerFileDownload(filename, content, mime);
    onNotify(`Export ${filename} généré et téléchargé.`, 'success');
  };

  const activePreview = imports.find((i) => i.id === previewImportId) ?? null;

  return (
    <div className="flex flex-col gap-5">
      {/* Exact Stitch 2-column primary grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Importation de géométries & maillages */}
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-headline text-[17px] font-semibold">
              Importation de géométries &amp; maillages
            </h1>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {imports.length} fichiers
            </span>
          </div>

          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Formats pris en charge :{' '}
            <span className="font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface">
              .msh (Gmsh v4), .step, .iges, .inp (Abaqus), .csv
            </span>
            .
          </p>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`p-6 rounded-md border border-dashed text-center transition-colors cursor-pointer ${
              dragging
                ? 'border-light-primary dark:border-dark-primary bg-light-primary/10 dark:bg-dark-primary/10'
                : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container hover:border-light-primary/60 dark:hover:border-dark-primary/60'
            }`}
          >
            <FileUp className="w-6 h-6 mx-auto text-light-primary dark:text-dark-primary mb-2" aria-hidden="true" />
            <p className="text-[13px] font-medium">
              Déposez un fichier de maillage ou cliquez pour parcourir
            </p>
            <p className="text-[11.5px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Inspection locale immédiate de l&apos;en-tête (.msh / .step / .csv / .json)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".msh,.step,.stp,.iges,.igs,.inp,.csv,.json,.txt"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) processFile(f);
                e.target.value = '';
              }}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-auto px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
          >
            Importer un maillage
          </button>
        </section>

        {/* Exports scientifiques récents */}
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[17px] font-semibold">
              Exports scientifiques récents
            </h2>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Cliquez pour télécharger
            </span>
          </div>

          <div className="font-mono text-[12px] flex flex-col gap-2">
            {exports.map((exp) => (
              <div
                key={exp.id}
                className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium text-light-on-surface dark:text-dark-on-surface">
                    {exp.filename}
                  </div>
                  <div className="font-body text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                    {exp.sourceRunId} · {exp.createdAt}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={
                      exp.status === 'Prêt'
                        ? 'text-light-success dark:text-dark-success whitespace-nowrap'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap'
                    }
                  >
                    {exp.status} ({exp.sizeLabel})
                  </span>
                  <button
                    type="button"
                    aria-label={`Télécharger ${exp.filename}`}
                    onClick={() => handleDownloadExport(exp)}
                    className="p-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Export Generator */}
          <form
            onSubmit={handleGenerateExport}
            className="mt-auto pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 sm:grid-cols-12 gap-2 items-end"
          >
            <label className="sm:col-span-5 flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Exécution source
              </span>
              <select
                value={selectedRunId}
                onChange={(e) => setSelectedRunId(e.target.value)}
                className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
              >
                {experiments.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} — {r.labCode}
                  </option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-3 flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Format
              </span>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as 'vtu' | 'tex' | 'csv' | 'json')}
                className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
              >
                <option value="vtu">.vtu</option>
                <option value="tex">.tex (IMRaD)</option>
                <option value="csv">.csv</option>
                <option value="json">.json</option>
              </select>
            </label>
            <button
              type="submit"
              className="sm:col-span-4 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary font-label text-[12px] font-medium whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Générer export</span>
            </button>
          </form>
        </section>
      </div>

      {/* Imported Files Table + Header Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
          <h2 className="font-headline text-[16px] font-semibold mb-3">
            Bibliothèque de géométries &amp; données importées
          </h2>
          <table className="w-full text-left border-collapse min-w-[460px]">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2 pr-4 font-medium">Fichier</th>
                <th className="py-2 pr-4 font-medium text-right">Taille</th>
                <th className="py-2 pr-4 font-medium text-right">Statut</th>
                <th className="py-2 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {imports.map((imp) => (
                <tr
                  key={imp.id}
                  onClick={() => setPreviewImportId(imp.id)}
                  className={`cursor-pointer transition-colors ${
                    previewImportId === imp.id
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                      : 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <td className="py-2.5 pr-4">
                    <div className="font-medium text-light-on-surface dark:text-dark-on-surface">
                      {imp.filename}
                    </div>
                    <div className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {imp.importedAt} {imp.nodes ? `· ${imp.nodes.toLocaleString('fr-FR')} nœuds` : ''}
                    </div>
                  </td>
                  <td className="py-2.5 pr-4 text-right whitespace-nowrap">
                    {formatBytes(imp.sizeBytes)}
                  </td>
                  <td
                    className={`py-2.5 pr-4 text-right whitespace-nowrap ${
                      imp.status === 'Reçu — non validé'
                        ? 'text-light-tertiary dark:text-dark-tertiary'
                        : imp.status === 'Avertissement'
                        ? 'text-light-tertiary dark:text-dark-tertiary'
                        : 'text-light-error dark:text-dark-error'
                    }`}
                  >
                    {imp.status}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      aria-label={`Supprimer ${imp.filename}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteImport(imp.id);
                      }}
                      className="p-1 rounded hover:text-light-error dark:hover:text-dark-error cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* File Preview Inspector */}
        <div className="lg:col-span-5 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <h3 className="font-headline text-[15px] font-semibold">
              Aperçu structurel du fichier
            </h3>
          </div>
          {activePreview ? (
            <>
              <div className="font-mono text-[11.5px] text-light-primary dark:text-dark-primary truncate">
                {activePreview.filename} ({activePreview.format})
              </div>
              <pre className="p-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11.5px] leading-relaxed overflow-x-auto max-h-48 whitespace-pre-wrap">
                {activePreview.previewText}
              </pre>
              <p className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activePreview.notes}
              </p>
            </>
          ) : (
            <p className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sélectionnez un fichier importé pour inspecter son en-tête.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
