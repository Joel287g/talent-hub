/**
 * Enumeración de errores de las plantillas de ofertas.
 * Cada valor representa un tipo de error que puede ocurrir al crear, editar o borrar una plantilla.
 *
 * @enum {string}
 * @readonly
 */

const PREFIX = 'TEMPLATE-';

export enum JobTemplateErrorsEnum {
  NOT_FOUND = `${PREFIX}NOT_FOUND`,
  NAME_ALREADY_EXISTS = `${PREFIX}NAME_ALREADY_EXISTS`,
  LIMIT_REACHED = `${PREFIX}LIMIT_REACHED`,
  INVALID_NAME = `${PREFIX}INVALID_NAME`,
  INVALID_SCHEDULE = `${PREFIX}INVALID_SCHEDULE`,
  NOTHING_TO_UPDATE = `${PREFIX}NOTHING_TO_UPDATE`,
}
