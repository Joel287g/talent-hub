//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { UpdateJobTemplateDto } from '@job-templates/application/dtos';
import { JobTemplateEntity } from '@job-templates/domain/entities';
import { JobTemplateErrors } from '@job-templates/domain/exceptions';
import {
  JOB_TEMPLATES_REPOSITORY,
  JobTemplatesRepository,
} from '@job-templates/domain/repositories';

@Injectable()
export class UpdateJobTemplateUseCase {
  constructor(
    @Inject(JOB_TEMPLATES_REPOSITORY)
    private readonly jobTemplatesRepository: JobTemplatesRepository,
  ) {}

  /**
   * Aplica una edición parcial a la plantilla mediante la entidad y la persiste.
   *
   * @param {JobTemplateEntity} jobTemplate - Plantilla del perfil activo (ya comprobada).
   * @param {UpdateJobTemplateDto} payload - Campos a cambiar, validados y saneados.
   * @returns {Promise<JobTemplateEntity>} Plantilla actualizada.
   * @throws {BaseException} 400 si no hay cambios o un campo no cumple las reglas; 404 si se borró entretanto.
   */
  public async execute(
    jobTemplate: JobTemplateEntity,
    payload: UpdateJobTemplateDto,
  ): Promise<JobTemplateEntity> {
    jobTemplate.update(payload);

    const UPDATED_JOB_TEMPLATE = await this.jobTemplatesRepository.update(jobTemplate);

    //* Se borró entre la consulta y la escritura
    if (!UPDATED_JOB_TEMPLATE) {
      throw JobTemplateErrors.notFound('JOB_TEMP-APP-USE-UPDA_JOB_TEMP-001');
    }

    return UPDATED_JOB_TEMPLATE;
  }
}
