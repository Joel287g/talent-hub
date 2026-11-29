//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { JobErrors } from '@jobs/domain/exceptions';
import { JOB_OFFERS_REPOSITORY, JobOffersRepository } from '@jobs/domain/repositories';

import { JobTemplateEntity, TemplateOwnerEntity } from '@job-templates/domain/entities';
import { JobTemplateErrors } from '@job-templates/domain/exceptions';
import {
  JOB_TEMPLATES_REPOSITORY,
  JobTemplatesRepository,
} from '@job-templates/domain/repositories';

@Injectable()
export class CreateJobTemplateFromOfferUseCase {
  constructor(
    @Inject(JOB_TEMPLATES_REPOSITORY)
    private readonly jobTemplatesRepository: JobTemplatesRepository,
    //* Puerto que exporta el `JobsModule`: solo se lee la oferta, nunca se modifica
    @Inject(JOB_OFFERS_REPOSITORY)
    private readonly jobOffersRepository: JobOffersRepository,
  ) {}

  /**
   * Crea una plantilla copiando una oferta propia del mismo perfil (sin fechas ni ids de los puestos).
   * Sirve con cualquier oferta del perfil, aunque esté caducada o cancelada.
   *
   * @param {TemplateOwnerEntity} owner - Perfil dueño (perfil activo del usuario).
   * @param {string} offerId - Id de la oferta de origen.
   * @param {string} name - Nombre interno de la plantilla.
   * @returns {Promise<JobTemplateEntity>} Plantilla creada.
   * @throws {BaseException} 404 `JOB-NOT_FOUND` si la oferta no existe o no la publicó ese perfil;
   * 409 si el perfil ya tiene el máximo de plantillas.
   */
  public async execute(
    owner: TemplateOwnerEntity,
    offerId: string,
    name: string,
  ): Promise<JobTemplateEntity> {
    const JOB_OFFER = await this.jobOffersRepository.findById(offerId);

    if (!JOB_OFFER) {
      throw JobErrors.notFound('JOB_TEMP-APP-USE-CREA_JOB_TEMP_FROM_OFFE-001');
    }

    const OWNER_TEMPLATES = await this.jobTemplatesRepository.countByOwner(owner);
    const JOB_TEMPLATE = JobTemplateEntity.fromJobOffer(JOB_OFFER, name, owner, OWNER_TEMPLATES);
    const CREATED_JOB_TEMPLATE = await this.jobTemplatesRepository.create(JOB_TEMPLATE);

    //* Otra alta simultánea ocupó el último hueco entre el recuento y la escritura
    if (!CREATED_JOB_TEMPLATE) {
      throw JobTemplateErrors.limitReached('JOB_TEMP-APP-USE-CREA_JOB_TEMP_FROM_OFFE-002');
    }

    return CREATED_JOB_TEMPLATE;
  }
}
