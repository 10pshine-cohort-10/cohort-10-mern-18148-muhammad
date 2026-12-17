import {
  Check,
  DatabaseBackup,
  Download,
  FileCode,
  FileText,
  FileType,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ExportFormat } from '../../api/notesTransfer.api';

const DEFAULT_SELECTION: ExportFormat[] = ['docx'];

const OPTIONS: {
  value: ExportFormat;
  icon: LucideIcon;
  /** Tailwind classes for the coloured square behind the icon. */
  tile: string;
  title: string;
  text: string;
  tag?: string;
}[] = [
  {
    value: 'docx',
    icon: FileText,
    tile: 'bg-blue-100 text-blue-600',
    title: 'Word document',
    text: 'Open and edit your notes in Microsoft Word or Google Docs.',
  },
  {
    value: 'pdf',
    icon: FileType,
    tile: 'bg-rose-100 text-rose-600',
    title: 'PDF',
    text: 'Easy to read, print or share. It cannot be edited.',
  },
  {
    value: 'md',
    icon: FileCode,
    tile: 'bg-violet-100 text-violet-600',
    title: 'Markdown',
    text: 'Plain text with simple formatting, for note apps like Obsidian or Notion.',
  },
  {
    value: 'json',
    icon: DatabaseBackup,
    tile: 'bg-emerald-100 text-emerald-600',
    title: 'Backup file',
    text: 'Keep a safe copy that you can restore into this app later.',
    tag: 'Can be re-imported',
  },
];

type Props = {
  open: boolean;
  onClose: () => void;
  /** Downloads the chosen files. Reject if something fails: the dialog then stays open for a retry. */
  onExport: (formats: ExportFormat[]) => Promise<void>;
};

/** Asks which file types to download. One or more can be chosen. */
export default function ExportDialog({ open, onClose, onExport }: Props) {
  const [selected, setSelected] = useState<ExportFormat[]>(DEFAULT_SELECTION);
  const [busy, setBusy] = useState(false);

  // Start from the default choice every time the dialog opens. This is done while rendering
  // (not in an effect), which is how React recommends adjusting state when a prop changes.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSelected(DEFAULT_SELECTION);
  }

  // Keep the latest values in a ref so the Escape listener does not need to be re-attached
  // (and the choice is not reset) every time the parent re-renders.
  const latest = useRef({ busy, onClose });
  useEffect(() => {
    latest.current = { busy, onClose };
  });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !latest.current.busy) latest.current.onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const toggle = (format: ExportFormat) =>
    setSelected((current) =>
      current.includes(format) ? current.filter((item) => item !== format) : [...current, format]
    );

  const handleDownload = async () => {
    // Download in the order shown in the list, whatever order the boxes were ticked in.
    const formats = OPTIONS.map((option) => option.value).filter((value) =>
      selected.includes(value)
    );
    if (formats.length === 0) return;

    setBusy(true);
    try {
      await onExport(formats);
      onClose();
    } catch {
      // The caller already shows an error message; keep the dialog open so the user can retry.
    } finally {
      setBusy(false);
    }
  };

  const count = selected.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-title"
        className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="export-title" className="text-lg font-semibold text-slate-900">
          Download your notes
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Choose how you want to save all your notes to this device. You can pick more than one.
        </p>

        <fieldset className="mt-4 space-y-3" disabled={busy}>
          <legend className="sr-only">File types</legend>
          {OPTIONS.map((option) => {
            const checked = selected.includes(option.value);
            const Icon = option.icon;
            return (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition focus-within:ring-2 focus-within:ring-indigo-300 ${
                  checked
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  value={option.value}
                  checked={checked}
                  onChange={() => toggle(option.value)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${option.tile}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                    {option.title}
                    {option.tag && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        {option.tag}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-600">{option.text}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                    checked ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
              </label>
            );
          })}
        </fieldset>

        {count > 1 && (
          <p className="mt-3 text-xs text-slate-500">
            {count} files will be downloaded. Your browser may ask to allow multiple downloads.
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy || count === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {busy ? 'Preparing…' : count > 1 ? `Download ${count} files` : 'Download'}
          </button>
        </div>
      </div>
    </div>
  );
}
