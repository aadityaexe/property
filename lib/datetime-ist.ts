/**
 * Parses a date (YYYY-MM-DD) and time (HH:mm or h:mm AM/PM) in Asia/Kolkata (+05:30)
 * into a UTC Date. Returns null if malformed.
 */
export function parseIstDateTime(dateStr: string, timeStr: string): Date | null {
  if (!dateStr || !timeStr) return null;
  const dateMatch = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dateMatch) return null;

  let hour = 0;
  let minute = 0;
  const t24 = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  const t12 = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (t24) {
    hour = parseInt(t24[1], 10);
    minute = parseInt(t24[2], 10);
  } else if (t12) {
    hour = parseInt(t12[1], 10);
    minute = parseInt(t12[2], 10);
    const meridiem = t12[3].toUpperCase();
    if (hour < 1 || hour > 12) return null;
    if (meridiem === 'PM' && hour !== 12) hour += 12;
    if (meridiem === 'AM' && hour === 12) hour = 0;
  } else {
    return null;
  }

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  const iso = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}T${hh}:${mm}:00+05:30`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}
