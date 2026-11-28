//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import { JobOfferEntity } from '@jobs/domain/entities';
import { JobErrors } from '@jobs/domain/exceptions';
import { JOB_OFFERS_REPOSITORY, JobOffersRepository } from '@jobs/domain/repositories';

@Injectable()
export class CancelJobOfferUseCase {
  constructor(
    @Inject(JOB_OFFERS_REPOSITORY)
    private readonly jobOffersRepository: JobOffersRepository,
  ) {}

  /**
   * Elimina una oferta del usuario con borrado lógico: pasa a `CANCELLED` y se conserva para quienes
   * ya se postularon. Solo cambian `status` y `cancelledAt`.
   *
   * @param {UserEntity} user - Usuario autenticado.
   * @param {string} id - Id de la oferta.
   * @returns {Promise<JobOfferEntity>} Oferta cancelada.
   * @throws {BaseException} 404 si no existe; 403 si no la publicó él; 409 si ya estaba cancelada.
   */
  public async execute(user: UserEntity, id: string): Promise<JobOfferEntity> {
    const JOB_OFFER = await this.jobOffersRepository.findById(id);

    if (!JOB_OFFER) {
      throw JobErrors.notFound('JOBS-APP-USE-CANC_JOB_OFFE-001');
    }

    JOB_OFFER.cancel(user.id);

    const CANCELLED_JOB_OFFER = await this.jobOffersRepository.cancel(JOB_OFFER);

    //* Otra petición la canceló entre la consulta y la escritura
    if (!CANCELLED_JOB_OFFER) {
      throw JobErrors.alreadyCancelled('JOBS-APP-USE-CANC_JOB_OFFE-002');
    }

    return CANCELLED_JOB_OFFER;
  }
}
