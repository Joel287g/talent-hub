//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import { JobTemplateEntity, TemplateOwnerEntity } from '@job-templates/domain/entities';
import { JobTemplateErrors } from '@job-templates/domain/exceptions';
import {
  JOB_TEMPLATES_REPOSITORY,
  JobTemplatesRepository,
} from '@job-templates/domain/repositories';

@Injectable()
export class FindJobTemplateUseCase {
  constructor(
    @Inject(JOB_TEMPLATES_REPOSITORY)
    private readonly jobTemplatesRepository: JobTemplatesRepository,
  ) {}

  /**
   * Busca una plantilla del perfil activo del usuario (para precargar el formulario, editarla o borrarla).
   *
   * @param {UserEntity} user - Usuario autenticado: su perfil activo debe ser el dueño.
   * @param {string} id - Id de la plantilla.
   * @returns {Promise<JobTemplateEntity>} Plantilla encontrada.
   * @throws {BaseException} 404 `TEMPLATE-NOT_FOUND` si no existe o es de otro perfil, aunque sea del mismo
   * usuario (no revela que existe); 404 si el perfil activo no existe.
   */
  public async execute(user: UserEntity, id: string): Promise<JobTemplateEntity> {
    const OWNER = TemplateOwnerEntity.fromActiveProfile(user);
    const JOB_TEMPLATE = await this.jobTemplatesRepository.findById(id);

    if (!JOB_TEMPLATE || !JOB_TEMPLATE.isOwnedBy(OWNER)) {
      throw JobTemplateErrors.notFound('JOB_TEMP-APP-USE-FIND_JOB_TEMP-001');
    }

    return JOB_TEMPLATE;
  }
}
