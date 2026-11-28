/**
 * Estado de una oferta. Se publica al crearla y eliminarla es un borrado lógico (`CANCELLED`).
 * La caducidad no es un estado: se calcula con `expiresAt`.
 *
 * @enum {string}
 * @readonly
 */
export enum JobOfferStatusEnum {
  PUBLISHED = 'PUBLISHED',
  CANCELLED = 'CANCELLED',
}
