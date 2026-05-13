import { apiClient } from './api-config';
import { FileRecord } from '@/types';

const MIME_MAP: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  heic: 'image/heic',
};

export async function uploadKycDocument(fileUri: string): Promise<FileRecord> {
  const filename = fileUri.split('/').pop() ?? 'image.jpg';
  const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
  const mime = MIME_MAP[ext] ?? 'image/jpeg';

  const form = new FormData();
  form.append('file', {
    uri: fileUri,
    name: filename,
    type: mime,
  } as unknown as Blob);

  const response = await apiClient.post<{ message: string; data: FileRecord }>(
    '/files/kyc_documents',
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );

  return response.data.data;
}
