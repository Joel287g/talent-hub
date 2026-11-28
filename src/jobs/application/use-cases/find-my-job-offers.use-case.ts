//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { PaginationDto } from '@common/application/dtos';
import { PaginatedType } from '@common/domain/interfaces';

import { UserEntity } from '@users/domain/entities';

import { JobOfferEntity } from '@jobs/domain/entities';
import { JOB_OFFERS_REPOSITORY, JobOffersRepository } from '@jobs/domain/repositories';

@Injectable()
export class FindMyJobOffersUseCase {
  constructor(
    @Inject(JOB_OFFERS_REPOSITORY)
    private readonly jobOffersRepository: JobOffersRepository,
  ) {}

  /**
   * Ofertas publicadas por el usuario con cualquiera de sus perfiles, incluidas las caducadas y canceladas,
   * las más recientes primero.
   *
   * @param {UserEntity} user - Usuario autenticado.
   * @param {PaginationDto} pagination - Página, validada.
   * @returns {Promise<PaginatedType<JobOfferEntity>>} Página de ofertas.
   */
  public async execute(
    user: UserEntity,
    pagination: PaginationDto,
  ): Promise<PaginatedType<JobOfferEntity>> {
    return await this.jobOffersRepository.findByPublisher(user.id, {
      page: pagination.page,
      limit: pagination.limit,
    });
  }
}
