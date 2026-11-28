/**
 * Enumeración de errores de las ofertas de empleo.
 * Cada valor representa un tipo de error que puede ocurrir al publicar, renovar o eliminar una oferta.
 *
 * @enum {string}
 * @readonly
 */

const PREFIX = 'JOB-';

export enum JobErrorsEnum {
  NOT_FOUND = `${PREFIX}NOT_FOUND`,
  NOT_OWNER = `${PREFIX}NOT_OWNER`,
  ALREADY_CANCELLED = `${PREFIX}ALREADY_CANCELLED`,
  ALREADY_STARTED = `${PREFIX}ALREADY_STARTED`,
  INVALID_SCHEDULE = `${PREFIX}INVALID_SCHEDULE`,
  INVALID_POSITIONS = `${PREFIX}INVALID_POSITIONS`,
  INVALID_BENEFITS = `${PREFIX}INVALID_BENEFITS`,
}
