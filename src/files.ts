import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// Writes the backup to a temporary file and opens the share sheet, so the person decides where it goes. The temporary copy is removed after.
export async function shareFile(name: string, text: string): Promise<void> {
  const f = new File(Paths.cache, name);
  if (f.exists) f.delete();
  f.create(); await f.write(text);
  try { await Sharing.shareAsync(f.uri, { mimeType: 'application/json', UTI: 'public.json' }); } finally { try { f.delete(); } catch { /* already gone */ } }
}
// The text of a file the person picks, or null when they cancel
export async function pickFile(): Promise<string | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'public.json', 'public.text'], copyToCacheDirectory: true });
  if (r.canceled || !r.assets[0]) return null;
  if ((r.assets[0].size || 0) > 10e6) return '';
  return new File(r.assets[0].uri).text();
}
