// src/utils/nameUtils.ts
// LUMINA — İsim Karşılaştırma
 
const FOLD: Record<string, string> = {
  ı: 'i', İ: 'i', I: 'i', ş: 's', Ş: 's', ğ: 'g', Ğ: 'g',
  ü: 'u', Ü: 'u', ö: 'o', Ö: 'o', ç: 'c', Ç: 'c',
};
 
// "@İsmail Kalfe", "ismailkalfe" ve "ISMAIL KALFE" aynı kişi sayılır
export const normalizeName = (name: string): string =>
  name
    .normalize('NFC')
    .replace(/[@\s]/g, '')
    .replace(/[ıİIşŞğĞüÜöÖçÇ]/g, (char) => FOLD[char])
    .toLowerCase();
 
// "@Ali, @Veli" veya "@Ali ve @Veli" → ["@Ali", "@Veli"]
export const splitAssignees = (assignee: string): string[] =>
  (assignee ?? '')
    .split(/,|&|\/|\s+ve\s+|(?=@)/)
    .map((name) => name.trim())
    .filter(Boolean);
