//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { PaginatedType } from '@common/domain/interfaces';

import { FindPublicJobOffersDto } from '@jobs/application/dtos';
import { JobOfferEntity } from '@jobs/domain/entities';
import { fromCalendarDate } from '@jobs/domain/helpers';
import { JOB_OFFERS_REPOSITORY, JobOffersRepository } from '@jobs/domain/repositories';

@Injectable()
export class FindPublicJobOffersUseCase {
  constructor(
    @Inject(JOB_OFFERS_REPOSITORY)
    private readonly jobOffersRepository: JobOffersRepository,
  ) {}

  /**
   * Listado público: ofertas `PUBLISHED` que aún no han caducado (`expiresAt > ahora`), con filtros opcionales.
   *
   * @param {FindPublicJobOffersDto} query - Filtros y página, validados.
   * @returns {Promise<PaginatedType<JobOfferEntity>>} Página de ofertas.
   */
  public async execute(query: FindPublicJobOffersDto): Promise<PaginatedType<JobOfferEntity>> {
    return await this.jobOffersRepository.findPublic({
      now: new Date(),
      page: query.page,
      limit: query.limit,
      city: query.city,
      specialty: query.specialty,
      danceStyle: query.danceStyle,
      venueType: query.venueType,
      from: query.from ? fromCalendarDate(query.from) : undefined,
      to: query.to ? fromCalendarDate(query.to) : undefined,
    });
  }
}
