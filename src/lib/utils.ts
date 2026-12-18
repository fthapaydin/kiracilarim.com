import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPhoneNumber(value: string) {
  if (!value) return '';
  let cleaned = value.replace(/\D/g, '');
  if (cleaned.length === 0) return '';
  
  if (cleaned.charAt(0) !== '0') {
     cleaned = '0' + cleaned;
  }
  
  let formatted = cleaned.substring(0, 1);
  if (cleaned.length > 1) {
    formatted += '(' + cleaned.substring(1, 4);
  }
  if (cleaned.length >= 5) {
    formatted += ') ' + cleaned.substring(4, 7);
  }
  if (cleaned.length >= 8) {
    formatted += ' ' + cleaned.substring(7, 9);
  }
  if (cleaned.length >= 10) {
    formatted += ' ' + cleaned.substring(9, 11);
  }
  
  return formatted;
}

export function cleanPhoneNumber(value: string) {
  return value.replace(/\D/g, '');
}
/** The URL if it is https, otherwise undefined: keeps javascript: or data: links from API data out of href. */
export function safeHttpsUrl(url?: string | null): string | undefined {
    if (!url) return undefined;
    try {
        return new URL(url).protocol === 'https:' ? url : undefined;
    } catch {
        return undefined;
    }
}
