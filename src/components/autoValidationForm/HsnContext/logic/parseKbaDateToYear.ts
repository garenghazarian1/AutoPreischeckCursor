export function parseKbaDateToYear(dateStr: string): number | null {
  if (!dateStr) return null;
  const parts = dateStr.split("-");
  if (parts.length !== 3) return null;
  const yearPart = parseInt(parts[2], 10);
  if (isNaN(yearPart)) return null;
  // 2-digit year: >=90 = 1990+, else 2000+
  const fullYear = yearPart >= 90 ? 1900 + yearPart : 2000 + yearPart;
  return fullYear;
}
