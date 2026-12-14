import { useRef, useState, type ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import { exportNotes, importNotes, type ExportFormat } from '../../api/notesTransfer.api';
import { downloadBlob } from '../../utils/downloadBlob';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { buttonClasses } from '../common/buttonClasses';
import ExportDialog from './ExportDialog';

const MAX_BYTES = 2 * 1024 * 1024;

/** Export (file types chosen in a popup) and Import (.json) buttons. */
export default function ImportExportMenu({ onImported }: { onImported: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  // Rejects when something fails, so ExportDialog stays open. The message is shown here.
  const handleExport = async (formats: ExportFormat[]) => {
    const day = new Date().toISOString().slice(0, 10);
    let lastError: unknown;
    let failed = 0;

    for (const format of formats) {
      try {
        downloadBlob(await exportNotes(format), `notes-${day}.${format}`);
      } catch (error) {
        failed += 1;
        lastError = error;
      }
    }

    if (failed === 0) {
      toast.success(
        formats.length === 1 ? 'Your notes were downloaded' : 'Your files were downloaded'
      );
      return;
    }
    toast.error(
      failed === formats.length
        ? getErrorMessage(lastError, 'Could not export your notes.')
        : `${failed} of ${formats.length} files could not be downloaded.`
    );
    throw lastError;
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // so the same file can be chosen again
    if (!file) return;
    if (file.size > MAX_BYTES) {
      toast.error('The file is larger than 2 MB.');
      return;
    }

    setBusy(true);
    try {
      const { imported, skipped } = await importNotes(file);
      const summary = `Imported ${imported} ${imported === 1 ? 'note' : 'notes'}`;
      toast.success(skipped ? `${summary}, skipped ${skipped} invalid` : summary);
      onImported();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not import the file.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={() => setExportOpen(true)}
        className={buttonClasses('secondary')}
      >
        Export
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className={buttonClasses('secondary')}
      >
        Import
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        aria-label="Import file"
        onChange={handleFile}
        className="hidden"
      />

      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
      />
    </div>
  );
}
