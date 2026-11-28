/**
 * Utilidades de fechas del dominio de ofertas, sin librerías externas (solo `Intl`).
 *
 * - **Día de calendario:** `YYYY-MM-DD`. Se guarda como `Date` a las 00:00 UTC, sin zona horaria.
 * - **Hora local:** `HH:mm` en la zona horaria IANA de la oferta (ej. `Europe/Madrid`).
 */

const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/;
const LOCAL_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY_MS = 24 * 60 * 60 * 1000;

//? `2026-02-30` cumple el formato pero no existe: se comprueba que la fecha no se desplace
export function isCalendarDate(value: string): boolean {
  if (!CALENDAR_DATE.test(value)) return false;

  const DATE = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(DATE.getTime()) && DATE.toISOString().startsWith(value);
}

export function isLocalTime(value: string): boolean {
  return LOCAL_TIME.test(value);
}

export function isTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function fromCalendarDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function toCalendarDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

//? Suma meses naturales a un día de calendario. Si el día no existe en el mes destino, se usa el último
//? (ej. 30-11 + 3 meses ➔ 28-02)
export function addMonths(date: Date, months: number): Date {
  const TARGET = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const LAST_DAY = new Date(
    Date.UTC(TARGET.getUTCFullYear(), TARGET.getUTCMonth() + 1, 0),
  ).getUTCDate();

  TARGET.setUTCDate(Math.min(date.getUTCDate(), LAST_DAY));
  return TARGET;
}

//? Diferencia (ms) entre la hora local de `timeZone` y UTC en un instante dado (ej. +1 h en Madrid en invierno)
function timeZoneOffset(instant: number, timeZone: string): number {
  const PARTS = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(instant));

  const PART = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(PARTS.find((part) => part.type === type)?.value);

  const LOCAL_AS_UTC = Date.UTC(
    PART('year'),
    PART('month') - 1,
    PART('day'),
    PART('hour'),
    PART('minute'),
    PART('second'),
  );

  return LOCAL_AS_UTC - Math.floor(instant / 1000) * 1000;
}

/**
 * Instante UTC de una hora local en una zona horaria (ej. `2026-12-12` `23:30` en Madrid ➔ `22:30Z`).
 * Tiene en cuenta los cambios de horario de verano.
 *
 * @param {Date} day - Día de calendario (00:00 UTC).
 * @param {string} time - Hora local `HH:mm`.
 * @param {string} timeZone - Zona horaria IANA.
 * @returns {Date} Instante en UTC.
 */
export function zonedTimeToUtc(day: Date, time: string, timeZone: string): Date {
  const [HOURS, MINUTES] = time.split(':').map(Number);
  const LOCAL_AS_UTC = day.getTime() + (HOURS * 60 + MINUTES) * 60 * 1000;

  //* Dos pasadas: el desfase puede cambiar justo entre la estimación y el instante real (cambio de hora)
  const FIRST_GUESS = LOCAL_AS_UTC - timeZoneOffset(LOCAL_AS_UTC, timeZone);
  return new Date(LOCAL_AS_UTC - timeZoneOffset(FIRST_GUESS, timeZone));
}
