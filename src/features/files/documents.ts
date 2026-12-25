// Document types of tenant files. The type is kept in front of the file name
// ("tapu__evrak.pdf"), the same way the mobile app does (document_category.dart).

export const DOCUMENT_TYPES = [
    { code: 'sozlesme', label: 'Sözleşme' },
    { code: 'teslim', label: 'Teslim tutanağı' },
    { code: 'dekont', label: 'Dekont / ödeme' },
    { code: 'tapu', label: 'Tapu' },
    { code: 'kimlik', label: 'Kimlik' },
    { code: 'foto', label: 'Fotoğraf' },
    { code: 'diger', label: 'Diğer' },
] as const;

export type DocumentCode = (typeof DOCUMENT_TYPES)[number]['code'];

const SEPARATOR = '__';
const EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'doc', 'docx', 'xls', 'xlsx'];
export const FILE_ACCEPT = EXTENSIONS.map(e => `.${e}`).join(',');
const MAX_MB = 10;

function split(name: string): { code: DocumentCode | null; rest: string } {
    const i = name.indexOf(SEPARATOR);
    const type = i > 0 ? DOCUMENT_TYPES.find(t => t.code === name.slice(0, i).toLowerCase()) : undefined;
    return type ? { code: type.code, rest: name.slice(i + SEPARATOR.length) } : { code: null, rest: name };
}

/** What to show for a stored file. */
export function describeFile(fileName: string): { name: string; type: string } {
    const { code, rest } = split(fileName);
    if (!code && /^kira_sozlesmesi/i.test(rest)) return { name: 'Kira sözleşmesi.pdf', type: 'Sözleşme' };
    const type = DOCUMENT_TYPES.find(t => t.code === code)?.label ?? 'Diğer';
    // Files uploaded before December 2026 were saved under a random name.
    const old = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}(\.\w+)?$/i.exec(rest);
    return { name: old ? `Belge${old[2] ?? ''}` : rest, type };
}

export const tagFileName = (fileName: string, code: DocumentCode) => `${code}${SEPARATOR}${split(fileName).rest}`;

/** Why the file can't be uploaded, or null. */
export function fileProblem(file: File): string | null {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!EXTENSIONS.includes(extension)) return 'Bu dosya türü desteklenmiyor. PDF, fotoğraf, Word veya Excel dosyası seçin.';
    if (file.size > MAX_MB * 1024 * 1024) return `Dosya en fazla ${MAX_MB} MB olabilir.`;
    if (file.size === 0) return 'Seçtiğiniz dosya boş.';
    return null;
}

export function formatFileSize(bytes: number): string {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return `${(bytes / 1024 ** i).toLocaleString('tr-TR', { maximumFractionDigits: i ? 1 : 0 })} ${units[i]}`;
}
