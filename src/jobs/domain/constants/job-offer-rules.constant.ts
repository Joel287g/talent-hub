/**
 * Reglas de negocio de las ofertas de empleo, compartidas por la entidad, los DTOs y los schemas.
 */
export const JOB_OFFER_RULES = {
  //* Puestos distintos que puede pedir una oferta
  MAX_POSITIONS: 10,
  //* Días que una oferta publicada (o renovada) aparece en el listado público
  PUBLICATION_DAYS: 14,
} as const;
