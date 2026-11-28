//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import { JobOfferEntity } from '@jobs/domain/entities';
import { JobErrors } from '@jobs/domain/exceptions';
import { JOB_OFFERS_REPOSITORY, JobOffersRepository } from '@jobs/domain/repositories';

@Injectable()
export class FindJobOfferUseCase {
  constructor(
    @Inject(JOB_OFFERS_REPOSITORY)
    private readonly jobOffersRepository: JobOffersRepository,
  ) {}

  /**
   * Busca una oferta por su id si el usuario puede verla: mientras es pública, o siempre si la publicó él.
   *
   * @param {UserEntity} user - Usuario autenticado.
   * @param {string} id - Id de la oferta.
   * @returns {Promise<JobOfferEntity>} Oferta encontrada.
   * @throws {BaseException} 404 si no existe o no puede verla (caducada o cancelada y ajena).
   */
  public async execute(user: UserEntity, id: string): Promise<JobOfferEntity> {
    const JOB_OFFER = await this.jobOffersRepository.findById(id);

    //* Una oferta que no puede ver responde igual que una que no existe: no se revela su existencia
    if (!JOB_OFFER || !JOB_OFFER.isVisibleTo(user.id)) {
      throw JobErrors.notFound('JOBS-APP-USE-FIND_JOB_OFFE-001');
    }

    return JOB_OFFER;
  }
}
