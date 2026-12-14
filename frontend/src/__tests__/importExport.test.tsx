import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import * as api from '../api/notesTransfer.api';
import ImportExportMenu from '../components/notes/ImportExportMenu';
import { downloadBlob } from '../utils/downloadBlob';

jest.mock('../api/notesTransfer.api', () => ({ exportNotes: jest.fn(), importNotes: jest.fn() }));
jest.mock('../utils/downloadBlob', () => ({ downloadBlob: jest.fn() }));
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const json = new File(['[]'], 'notes.json', { type: 'application/json' });

describe('ImportExportMenu', () => {
  beforeEach(() => jest.clearAllMocks());

  it('opens a popup with the file types when Export is clicked', async () => {
    render(<ImportExportMenu onImported={jest.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Export' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Word document/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /PDF/ })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Markdown/ })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Backup file/ })).toBeInTheDocument();
  });

  it('downloads the chosen file type and closes the popup', async () => {
    jest.mocked(api.exportNotes).mockResolvedValue(new Blob(['x']));
    render(<ImportExportMenu onImported={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('checkbox', { name: /Word document/ })); // untick
    await userEvent.click(screen.getByRole('checkbox', { name: /PDF/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Download' }));

    expect(api.exportNotes).toHaveBeenCalledTimes(1);
    expect(api.exportNotes).toHaveBeenCalledWith('pdf');
    await waitFor(() => expect(downloadBlob).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('downloads several file types at once', async () => {
    jest.mocked(api.exportNotes).mockResolvedValue(new Blob(['x']));
    render(<ImportExportMenu onImported={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('checkbox', { name: /PDF/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Download 2 files' }));

    await waitFor(() => expect(downloadBlob).toHaveBeenCalledTimes(2));
    expect(api.exportNotes).toHaveBeenCalledWith('docx');
    expect(api.exportNotes).toHaveBeenCalledWith('pdf');
  });

  it('cannot download with nothing selected', async () => {
    render(<ImportExportMenu onImported={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('checkbox', { name: /Word document/ }));

    expect(screen.getByRole('button', { name: 'Download' })).toBeDisabled();
  });

  it('keeps the popup open and shows the error when the download fails', async () => {
    jest
      .mocked(api.exportNotes)
      .mockRejectedValue({ response: { data: { error: { message: 'Server down' } } } });
    render(<ImportExportMenu onImported={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('button', { name: 'Download' }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Server down'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(downloadBlob).not.toHaveBeenCalled();
  });

  it('imports a file, shows a summary and reloads', async () => {
    jest.mocked(api.importNotes).mockResolvedValue({ imported: 2, skipped: 1, errors: [] });
    const onImported = jest.fn();
    render(<ImportExportMenu onImported={onImported} />);

    await userEvent.upload(screen.getByLabelText('Import file'), json);

    await waitFor(() => expect(onImported).toHaveBeenCalled());
    expect(toast.success).toHaveBeenCalledWith('Imported 2 notes, skipped 1 invalid');
  });

  it('shows the server error', async () => {
    jest
      .mocked(api.importNotes)
      .mockRejectedValue({ response: { data: { error: { message: 'Bad file' } } } });
    render(<ImportExportMenu onImported={jest.fn()} />);

    await userEvent.upload(screen.getByLabelText('Import file'), json);

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Bad file'));
  });
});
