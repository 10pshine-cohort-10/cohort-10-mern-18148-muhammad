import client from './client';

export type ExportFormat = 'docx' | 'pdf' | 'md' | 'json';

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: { index: number; message: string }[];
}

export const exportNotes = async (format: ExportFormat): Promise<Blob> => {
  try {
    const response = await client.get('/notes/export', {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    // With responseType 'blob' the server's JSON error arrives as a Blob too: turn it back.
    const { response } = error as { response?: { data: unknown } };
    if (response?.data instanceof Blob) {
      response.data = await response.data
        .text()
        .then(JSON.parse)
        .catch(() => undefined);
    }
    throw error;
  }
};

export const importNotes = async (file: File): Promise<ImportResult> => {
  const form = new FormData();
  form.append('file', file); // the browser sets the multipart Content-Type itself
  const response = await client.post('/notes/import', form);
  return response.data.data;
};
