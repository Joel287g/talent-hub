//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { JobTemplateEntity } from '@job-templates/domain/entities';
import { JobTemplateErrors } from '@job-templates/domain/exceptions';
import {
  JOB_TEMPLATES_REPOSITORY,
  JobTemplatesRepository,
} from '@job-templates/domain/repositories';

@Injectable()
export class DeleteJobTemplateUseCase {
  constructor(
    @Inject(JOB_TEMPLATES_REPOSITORY)
    private readonly jobTemplatesRepository: JobTemplatesRepository,
  ) {}

  /**
   * Borra la plantilla de verdad (borrado físico): no es pública ni tiene postulaciones. Las ofertas
   * creadas a partir de ella no se ven afectadas.
   *
   * @param {JobTemplateEntity} jobTemplate - Plantilla del perfil activo (ya comprobada).
   * @returns {Promise<JobTemplateEntity>} Plantilla borrada (último estado).
   * @throws {BaseException} 404 si ya se había borrado.
   */
  public async execute(jobTemplate: JobTemplateEntity): Promise<JobTemplateEntity> {
    const DELETED = await this.jobTemplatesRepository.delete(jobTemplate);

    //* Otra petición la borró entre la consulta y la escritura
    if (!DELETED) {
      throw JobTemplateErrors.notFound('JOB_TEMP-APP-USE-DELE_JOB_TEMP-001');
    }

    return jobTemplate;
  }
}
