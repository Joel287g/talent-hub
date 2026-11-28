//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { TemplateOwnerEntity } from '@job-templates/domain/entities';
import { JobTemplateErrors } from '@job-templates/domain/exceptions';
import {
  JOB_TEMPLATES_REPOSITORY,
  JobTemplatesRepository,
} from '@job-templates/domain/repositories';

@Injectable()
export class CheckJobTemplateNameUseCase {
  constructor(
    @Inject(JOB_TEMPLATES_REPOSITORY)
    private readonly jobTemplatesRepository: JobTemplatesRepository,
  ) {}

  /**
   * Comprueba que el perfil no tenga ya una plantilla con ese nombre (sin distinguir mayúsculas ni tildes),
   * antes de que lo rechace el índice único.
   *
   * @param {TemplateOwnerEntity} owner - Perfil dueño.
   * @param {string} name - Nombre que se quiere usar.
   * @param {string | null} exceptId - Plantilla que se está editando: su propio nombre no cuenta como duplicado.
   * @throws {BaseException} 409 `TEMPLATE-NAME_ALREADY_EXISTS` si el nombre ya está en uso en ese perfil.
   */
  public async execute(
    owner: TemplateOwnerEntity,
    name: string,
    exceptId: string | null = null,
  ): Promise<void> {
    const EXISTING_TEMPLATE = await this.jobTemplatesRepository.findByName(owner, name.trim());

    if (EXISTING_TEMPLATE && EXISTING_TEMPLATE.id !== exceptId) {
      throw JobTemplateErrors.nameAlreadyExists('JOB_TEMP-APP-USE-CHEC_JOB_TEMP_NAME-001');
    }
  }
}
