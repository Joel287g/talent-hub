//? Imports de usuario
import { PaginatedType, PaginationType } from '@common/domain/interfaces';
import { BaseRepositoryInterface } from '@common/repositories';

import { DanceStyleEnum, SpecialtyEnum } from '@users/domain/enums';

import { JobOfferEntity } from '@jobs/domain/entities';
import { VenueTypeEnum } from '@jobs/domain/enums';

export const JOB_OFFERS_REPOSITORY = Symbol('JOB_OFFERS_REPOSITORY');

//TODO: Filtros y normalización de la ciudad pendientes de decidir
export interface FindPublicJobOffersType extends PaginationType {
  //* Solo PUBLISHED con `expiresAt > now`
  now: Date;
  city?: string;
  specialty?: SpecialtyEnum;
  danceStyle?: DanceStyleEnum;
  venueType?: VenueTypeEnum;
  //* Trabajos que empiezan a partir de / terminan antes de (días de calendario)
  from?: Date;
  to?: Date;
}

//! Sin `update` genérico: las ofertas son inmutables. Solo se escriben los campos de control
export interface JobOffersRepository extends BaseRepositoryInterface<JobOfferEntity> {
  findById(id: string): Promise<JobOfferEntity | null>;
  findPublic(query: FindPublicJobOffersType): Promise<PaginatedType<JobOfferEntity>>;
  findByPublisher(
    userId: string,
    pagination: PaginationType,
  ): Promise<PaginatedType<JobOfferEntity>>;
  create(entity: JobOfferEntity): Promise<JobOfferEntity>;
  //* `$set` de `expiresAt` y `renewedAt`, solo si sigue `PUBLISHED` (si no, `null`: se canceló entretanto)
  renew(entity: JobOfferEntity): Promise<JobOfferEntity | null>;
  //* `$set` de `status` y `cancelledAt` (borrado lógico), solo si sigue `PUBLISHED` (si no, `null`)
  cancel(entity: JobOfferEntity): Promise<JobOfferEntity | null>;
  exists(id: string): Promise<boolean>;
}
