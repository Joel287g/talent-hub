//? Imports de codigo
import { Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import { CreateJobTemplateFromOfferDto } from '@job-templates/application/dtos';
import {
  CheckJobTemplateNameUseCase,
  CreateJobTemplateFromOfferUseCase,
} from '@job-templates/application/use-cases';
import { JobTemplateEntity, TemplateOwnerEntity } from '@job-templates/domain/entities';

@Injectable()
export class CreateJobTemplateFromOfferService {
  constructor(
    private readonly checkJobTemplateNameUseCase: CheckJobTemplateNameUseCase,
    private readonly createJobTemplateFromOfferUseCase: CreateJobTemplateFromOfferUseCase,
  ) {}

  /**
   * Guarda una oferta propia como plantilla del perfil activo tras comprobar que el nombre no esté en uso.
   *
   * @param {UserEntity} user - Usuario autenticado: su perfil activo debe ser quien publicó la oferta.
   * @param {string} offerId - Id de la oferta de origen.
   * @param {CreateJobTemplateFromOfferDto} payload - Nombre de la plantilla.
   * @returns {Promise<JobTemplateEntity>} Plantilla creada.
   * @throws {BaseException} 404 si el perfil activo o la oferta no existen (o es de otro perfil); 409 si el
   * nombre está en uso o se alcanzó el límite.
   */
  public async execute(
    user: UserEntity,
    offerId: string,
    payload: CreateJobTemplateFromOfferDto,
  ): Promise<JobTemplateEntity> {
    const OWNER = TemplateOwnerEntity.fromActiveProfile(user);

    await this.checkJobTemplateNameUseCase.execute(OWNER, payload.name);

    return await this.createJobTemplateFromOfferUseCase.execute(OWNER, offerId, payload.name);
  }
}
