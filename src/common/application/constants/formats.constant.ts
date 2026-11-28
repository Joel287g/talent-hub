//* Hora del día en formato 24 h `HH:mm` (00:00 - 23:59). Compartido por los DTOs y los schemas
export const TIME_HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/;

//* Día de calendario `YYYY-MM-DD` (la existencia de la fecha la comprueba `@IsISO8601({ strict: true })`)
export const DATE_YYYY_MM_DD = /^\d{4}-\d{2}-\d{2}$/;
