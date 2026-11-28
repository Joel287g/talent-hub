//? Imports de codigo
import { Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import { CreateJobTemplateDto } from '@job-templates/application/dtos';
import {
  CheckJobTemplateNameUseCase,
  CreateJobTemplateUseCase,
} from '@job-templates/application/use-cases';
import { JobTemplateEntity, TemplateOwnerEntity } from '@job-templates/domain/entities';

@Injectable()
export class CreateJobTemplateService {
  constructor(
    private readonly checkJobTemplateNameUseCase: CheckJobTemplateNameUseCase,
    private readonly createJobTemplateUseCase: CreateJobTemplateUseCase,
  ) {}

  /**
   * Crea una plantilla para el perfil activo tras comprobar que su nombre no esté en uso en ese perfil.
   *
   * @param {UserEntity} user - Usuario autenticado: su perfil activo será el dueño.
   * @param {CreateJobTemplateDto} payload - Body de la plantilla, validado y saneado.
   * @returns {Promise<JobTemplateEntity>} Plantilla creada.
   * @throws {BaseException} 404 si el perfil activo no existe; 409 si el nombre está en uso o se alcanzó el
   * límite; 400 si un campo no cumple las reglas.
   */
  public async execute(
    user: UserEntity,
    payload: CreateJobTemplateDto,
  ): Promise<JobTemplateEntity> {
    const OWNER = TemplateOwnerEntity.fromActiveProfile(user);

    await this.checkJobTemplateNameUseCase.execute(OWNER, payload.name);

    return await this.createJobTemplateUseCase.execute(OWNER, payload);
  }
}
