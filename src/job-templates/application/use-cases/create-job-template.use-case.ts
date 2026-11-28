//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { CreateJobTemplateDto } from '@job-templates/application/dtos';
import { JobTemplateEntity, TemplateOwnerEntity } from '@job-templates/domain/entities';
import {
  JOB_TEMPLATES_REPOSITORY,
  JobTemplatesRepository,
} from '@job-templates/domain/repositories';

@Injectable()
export class CreateJobTemplateUseCase {
  constructor(
    @Inject(JOB_TEMPLATES_REPOSITORY)
    private readonly jobTemplatesRepository: JobTemplatesRepository,
  ) {}

  /**
   * Crea una plantilla para el perfil. La entidad comprueba el límite de plantillas y valida lo informado.
   *
   * @param {TemplateOwnerEntity} owner - Perfil dueño (perfil activo del usuario).
   * @param {CreateJobTemplateDto} payload - Body de la plantilla, validado y saneado.
   * @returns {Promise<JobTemplateEntity>} Plantilla creada.
   * @throws {BaseException} 409 si el perfil ya tiene el máximo de plantillas; 400 si un campo no cumple las reglas.
   */
  public async execute(
    owner: TemplateOwnerEntity,
    payload: CreateJobTemplateDto,
  ): Promise<JobTemplateEntity> {
    const OWNER_TEMPLATES = await this.jobTemplatesRepository.countByOwner(owner);
    const JOB_TEMPLATE = JobTemplateEntity.create(payload, owner, OWNER_TEMPLATES);

    return await this.jobTemplatesRepository.create(JOB_TEMPLATE);
  }
}
