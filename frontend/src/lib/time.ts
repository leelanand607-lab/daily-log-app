export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function formatDateLabel(dateStr: string): string {
  const today = getTodayDateString();
  if (dateStr === today) return 'Today';
  if (dateStr === shiftDateString(today, -1)) return 'Yesterday';
  if (dateStr === shiftDateString(today, 1)) return 'Tomorrow';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatShortBarDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Formats a Date into `YYYY-MM-DDTHH:mm` for `<input type="datetime-local">` using local time.
 */
export function toDateTimeLocalValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function isoToDateTimeLocalValue(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) {
    return toDateTimeLocalValue(new Date());
  }
  return toDateTimeLocalValue(dt);
}

/**
 * Converts a `YYYY-MM-DDTHH:mm` local input string into an ISO-8601 string with local timezone offset.
 */
export function dateTimeLocalToOffsetIso(localValue: string): string {
  const dt = new Date(localValue);
  if (Number.isNaN(dt.getTime())) {
    return new Date().toISOString();
  }
  const offsetMin = -dt.getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const offH = String(Math.floor(abs / 60)).padStart(2, '0');
  const offM = String(abs % 60).padStart(2, '0');

  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  const ss = String(dt.getSeconds()).padStart(2, '0');

  return `${y}-${m}-${d}T${hh}:${mm}:${ss}${sign}${offH}:${offM}`;
}

export function formatTimeOnly(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '--:--';
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatTimestamp(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const datePart = dt.toLocaleDateString(undefined, { month: 'short', day: '2-digit' });
  const timePart = formatTimeOnly(iso);
  return `${datePart} · ${timePart}`;
}

export function formatLogValue(value: string | null, dataType: string): string {
  if (value === null || value === undefined || value.trim() === '') return '';
  if (dataType === 'DURATION') {
    const trimmed = value.trim();
    return trimmed.endsWith('m') || trimmed.endsWith('min') ? trimmed : `${trimmed}m`;
  }
  if (dataType === 'BOOLEAN') {
    const lower = value.trim().toLowerCase();
    return lower === 'true' || lower === 'yes' || lower === '1' ? 'Yes' : 'No';
  }
  return value;
}

export function getCurrentLocalHHmm(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}
