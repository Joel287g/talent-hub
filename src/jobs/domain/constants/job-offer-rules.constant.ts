/**
 * Reglas de negocio de las ofertas de empleo, compartidas por la entidad, los DTOs y los schemas.
 */
export const JOB_OFFER_RULES = {
  //* Puestos distintos que puede pedir una oferta
  MAX_POSITIONS: 10,
  //* Días que una oferta publicada (o renovada) aparece en el listado público
  PUBLICATION_DAYS: 14,
  //* Duración máxima del trabajo: del primer al último día, menos de 3 meses naturales (evita ofertas infinitas)
  MAX_SCHEDULE_MONTHS: 3,
  //* Días que caben como máximo en 3 meses naturales (ej. 01-07 ➔ 30-09). Tope de `sessions` para el DTO
  MAX_SESSIONS: 92,
} as const;
