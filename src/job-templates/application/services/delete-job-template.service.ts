//? Imports de codigo
import { Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import {
  DeleteJobTemplateUseCase,
  FindJobTemplateUseCase,
} from '@job-templates/application/use-cases';
import { JobTemplateEntity } from '@job-templates/domain/entities';

@Injectable()
export class DeleteJobTemplateService {
  constructor(
    private readonly findJobTemplateUseCase: FindJobTemplateUseCase,
    private readonly deleteJobTemplateUseCase: DeleteJobTemplateUseCase,
  ) {}

  /**
   * Borra una plantilla del perfil activo.
   *
   * @param {UserEntity} user - Usuario autenticado.
   * @param {string} id - Id de la plantilla.
   * @returns {Promise<JobTemplateEntity>} Plantilla borrada (último estado).
   * @throws {BaseException} 404 si no existe, es de otro perfil o ya se había borrado.
   */
  public async execute(user: UserEntity, id: string): Promise<JobTemplateEntity> {
    const JOB_TEMPLATE = await this.findJobTemplateUseCase.execute(user, id);
    return await this.deleteJobTemplateUseCase.execute(JOB_TEMPLATE);
  }
}
