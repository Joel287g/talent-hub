//? Imports de usuario
import { PaginatedType, PaginationType } from '@common/domain/interfaces';
import { BaseRepositoryInterface } from '@common/repositories';

import { JobTemplateEntity, TemplateOwnerEntity } from '@job-templates/domain/entities';

export const JOB_TEMPLATES_REPOSITORY = Symbol('JOB_TEMPLATES_REPOSITORY');

export interface JobTemplatesRepository extends BaseRepositoryInterface<JobTemplateEntity> {
  //* Un id con formato inválido equivale a inexistente (`null`)
  findById(id: string): Promise<JobTemplateEntity | null>;
  //* Solo las del perfil exacto (usuario + tipo + empresa), de la última editada a la más antigua
  findByOwner(
    owner: TemplateOwnerEntity,
    pagination: PaginationType,
  ): Promise<PaginatedType<JobTemplateEntity>>;
  countByOwner(owner: TemplateOwnerEntity): Promise<number>;
  //* Mismo nombre en el perfil sin distinguir mayúsculas ni tildes (la collation del índice único)
  findByName(owner: TemplateOwnerEntity, name: string): Promise<JobTemplateEntity | null>;
  //! `null` si el perfil ya tiene el máximo de plantillas: el límite lo garantiza la persistencia, también
  //! con altas simultáneas (la consulta previa de la entidad solo lo anticipa)
  create(entity: JobTemplateEntity): Promise<JobTemplateEntity | null>;
  //* `$set` del contenido y `updatedAt`; nunca `owner` ni `createdAt`. `null` si ya no existe
  update(entity: JobTemplateEntity): Promise<JobTemplateEntity | null>;
  //* Borrado físico: una plantilla no es pública ni tiene postulaciones. `false` si ya no existía
  delete(entity: JobTemplateEntity): Promise<boolean>;
  exists(id: string): Promise<boolean>;
}
