//? Imports de codigo
import { Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import { UpdateJobTemplateDto } from '@job-templates/application/dtos';
import {
  CheckJobTemplateNameUseCase,
  FindJobTemplateUseCase,
  UpdateJobTemplateUseCase,
} from '@job-templates/application/use-cases';
import { JobTemplateEntity } from '@job-templates/domain/entities';

@Injectable()
export class UpdateJobTemplateService {
  constructor(
    private readonly findJobTemplateUseCase: FindJobTemplateUseCase,
    private readonly checkJobTemplateNameUseCase: CheckJobTemplateNameUseCase,
    private readonly updateJobTemplateUseCase: UpdateJobTemplateUseCase,
  ) {}

  /**
   * Edita una plantilla del perfil activo. Si cambia el nombre, comprueba antes que no esté en uso; su propio
   * nombre no cuenta como duplicado (se pueden cambiar solo las mayúsculas o las tildes).
   *
   * @param {UserEntity} user - Usuario autenticado.
   * @param {string} id - Id de la plantilla.
   * @param {UpdateJobTemplateDto} payload - Campos a cambiar, validados y saneados.
   * @returns {Promise<JobTemplateEntity>} Plantilla actualizada.
   * @throws {BaseException} 404 si no existe o es de otro perfil; 409 si el nombre está en uso;
   * 400 si no hay cambios o un campo no cumple las reglas.
   */
  public async execute(
    user: UserEntity,
    id: string,
    payload: UpdateJobTemplateDto,
  ): Promise<JobTemplateEntity> {
    const JOB_TEMPLATE = await this.findJobTemplateUseCase.execute(user, id);

    if (payload.name !== undefined) {
      await this.checkJobTemplateNameUseCase.execute(
        JOB_TEMPLATE.owner,
        payload.name,
        JOB_TEMPLATE.id,
      );
    }

    return await this.updateJobTemplateUseCase.execute(JOB_TEMPLATE, payload);
  }
}
