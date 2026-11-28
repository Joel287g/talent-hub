/**
 * Tipo de lugar donde se realiza el trabajo. Independiente del tipo de empresa que publica la oferta
 * (ej. una agencia que contrata para una discoteca).
 *
 * @enum {string}
 * @readonly
 */
export enum VenueTypeEnum {
  NIGHTCLUB = 'NIGHTCLUB',
  CLUB = 'CLUB',
  BAR = 'BAR',
  HOOKAH_LOUNGE = 'HOOKAH_LOUNGE',
  RESTAURANT = 'RESTAURANT',
  HOTEL = 'HOTEL',
  PRIVATE_EVENT = 'PRIVATE_EVENT',
  FESTIVAL = 'FESTIVAL',
  THEATER = 'THEATER',
  ACADEMY = 'ACADEMY',
  OTHER = 'OTHER',
}
