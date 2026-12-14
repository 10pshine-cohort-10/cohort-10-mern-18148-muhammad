import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import * as notesApi from '../../api/notes.api';
import { useNoteChangedElsewhere } from '../../hooks/useNoteChangedElsewhere';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import type { Note } from '../../types/note';
import { getErrorMessage, getFieldErrors } from '../../utils/getErrorMessage';
import { sanitizeHtml } from '../../utils/sanitizeHtml';
import Button from '../common/Button';
import ConfirmDialog from '../common/ConfirmDialog';
import Input from '../common/Input';
import RichTextEditor from './RichTextEditor';

const MAX_TITLE = 200;
const MAX_CONTENT_LENGTH = 100000; // same limit as the backend's note validator

/** Title + editor + Save/Cancel. `note` is missing when creating a new one. */
export default function NoteForm({ note }: { note?: Note }) {
  const navigate = useNavigate();
  const [initialContent] = useState(() => sanitizeHtml(note?.content));
  const [title, setTitle] = useState(note?.title ?? '');
  const [titleError, setTitleError] = useState('');
  const [saving, setSaving] = useState(false);

  // Refs, because the leave checks and the keyboard shortcut need the newest values.
  const titleRef = useRef(title);
  const contentRef = useRef(initialContent);
  const baselineRef = useRef({ title, content: initialContent });
  const savingRef = useRef(false);

  const hasChanges = useCallback(
    () =>
      titleRef.current !== baselineRef.current.title ||
      contentRef.current !== baselineRef.current.content,
    []
  );
  const { blocker, allowLeave } = useUnsavedChanges(hasChanges);
  // Another tab or device saved or deleted this note. Our own save is ignored.
  const changedElsewhere = useNoteChangedElsewhere(note?.id, () => !savingRef.current);

  // TipTap may write the same HTML a little differently, so compare with its own version.
  const handleReady = useCallback((content: string) => {
    contentRef.current = content;
    baselineRef.current = { ...baselineRef.current, content };
  }, []);

  const handleChange = useCallback((content: string) => {
    contentRef.current = content;
  }, []);

  const save = useCallback(async () => {
    if (savingRef.current) return; // a double click or a repeated Ctrl+S

    const values = { title: titleRef.current.trim(), content: contentRef.current };
    if (!values.title) {
      setTitleError('Title is required');
      return;
    }
    if (values.content.length > MAX_CONTENT_LENGTH) {
      toast.error('This note is too long to save. Please shorten it.');
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      if (note) await notesApi.updateNote(note.id, values);
      else await notesApi.createNote(values);
      toast.success('Note saved');
      allowLeave();
      navigate('/');
    } catch (error) {
      setTitleError(getFieldErrors(error).title ?? '');
      toast.error(getErrorMessage(error, 'Could not save the note.'));
      savingRef.current = false;
      setSaving(false);
    }
  }, [note, navigate, allowLeave]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return;
      event.preventDefault(); // not the browser's "Save page"
      if (!document.querySelector('dialog[open]')) save();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [save]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">{note ? 'Edit note' : 'New note'}</h1>
      {changedElsewhere && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <p>
            {changedElsewhere === 'deleted'
              ? 'This note was deleted elsewhere.'
              : 'This note was updated elsewhere.'}
          </p>
          {changedElsewhere === 'updated' && (
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Load latest version
            </Button>
          )}
        </div>
      )}
      <Input
        label="Title"
        value={title}
        maxLength={MAX_TITLE}
        error={titleError}
        autoFocus={!note}
        onChange={(event) => {
          titleRef.current = event.target.value;
          setTitle(event.target.value);
          setTitleError('');
        }}
      />
      <RichTextEditor
        initialContent={initialContent}
        onReady={handleReady}
        onChange={handleChange}
      />
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={() => navigate('/')} disabled={saving}>
          Cancel
        </Button>
        <Button onClick={save} loading={saving}>
          Save
        </Button>
      </div>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Discard changes?"
        message="Your unsaved changes will be lost."
        confirmLabel="Discard"
        onConfirm={() => {
          if (blocker.state === 'blocked') blocker.proceed();
        }}
        onCancel={() => {
          if (blocker.state === 'blocked') blocker.reset();
        }}
      />
    </div>
  );
}
