//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { PaginatedType, PaginationType } from '@common/domain/interfaces';

import { UserEntity } from '@users/domain/entities';

import { JobTemplateEntity, TemplateOwnerEntity } from '@job-templates/domain/entities';
import {
  JOB_TEMPLATES_REPOSITORY,
  JobTemplatesRepository,
} from '@job-templates/domain/repositories';

@Injectable()
export class FindMyJobTemplatesUseCase {
  constructor(
    @Inject(JOB_TEMPLATES_REPOSITORY)
    private readonly jobTemplatesRepository: JobTemplatesRepository,
  ) {}

  /**
   * Plantillas del perfil activo, de la última editada a la más antigua. Las de los demás perfiles del
   * usuario no aparecen.
   *
   * @param {UserEntity} user - Usuario autenticado.
   * @param {PaginationType} pagination - Página y tamaño de página.
   * @returns {Promise<PaginatedType<JobTemplateEntity>>} Página de plantillas.
   * @throws {BaseException} 404 si el perfil activo no existe.
   */
  public async execute(
    user: UserEntity,
    pagination: PaginationType,
  ): Promise<PaginatedType<JobTemplateEntity>> {
    const OWNER = TemplateOwnerEntity.fromActiveProfile(user);
    return await this.jobTemplatesRepository.findByOwner(OWNER, pagination);
  }
}
