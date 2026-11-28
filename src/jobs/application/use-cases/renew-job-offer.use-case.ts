//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import { JobOfferEntity } from '@jobs/domain/entities';
import { JobErrors } from '@jobs/domain/exceptions';
import { JOB_OFFERS_REPOSITORY, JobOffersRepository } from '@jobs/domain/repositories';

@Injectable()
export class RenewJobOfferUseCase {
  constructor(
    @Inject(JOB_OFFERS_REPOSITORY)
    private readonly jobOffersRepository: JobOffersRepository,
  ) {}

  /**
   * Vuelve a dar los días de publicación a una oferta del usuario. Solo cambian `expiresAt` y `renewedAt`.
   *
   * @param {UserEntity} user - Usuario autenticado.
   * @param {string} id - Id de la oferta.
   * @returns {Promise<JobOfferEntity>} Oferta renovada.
   * @throws {BaseException} 404 si no existe; 403 si no la publicó él; 409 si está cancelada o ya ha empezado.
   */
  public async execute(user: UserEntity, id: string): Promise<JobOfferEntity> {
    const JOB_OFFER = await this.jobOffersRepository.findById(id);

    if (!JOB_OFFER) {
      throw JobErrors.notFound('JOBS-APP-USE-RENE_JOB_OFFE-001');
    }

    JOB_OFFER.renew(user.id);

    const RENEWED_JOB_OFFER = await this.jobOffersRepository.renew(JOB_OFFER);

    //* La oferta se canceló entre la consulta y la escritura
    if (!RENEWED_JOB_OFFER) {
      throw JobErrors.alreadyCancelled('JOBS-APP-USE-RENE_JOB_OFFE-002');
    }

    return RENEWED_JOB_OFFER;
  }
}
