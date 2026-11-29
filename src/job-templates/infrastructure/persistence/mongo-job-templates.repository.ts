//? Imports de codigo
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isObjectIdOrHexString, Model, mongo, QueryFilter } from 'mongoose';

//? Imports de usuario
import { PaginatedType, PaginationType } from '@common/domain/interfaces';
import { BaseRepository } from '@common/repositories';

import { JOB_TEMPLATE_RULES } from '@job-templates/domain/constants';
import { JobTemplateEntity, TemplateOwnerEntity } from '@job-templates/domain/entities';
import { JobTemplatesRepository } from '@job-templates/domain/repositories';
import { JobTemplateMapper } from '@job-templates/infrastructure/persistence/job-template.mapper';
import {
  JobTemplates,
  TEMPLATE_NAME_COLLATION,
  TEMPLATE_SLOT_KEY,
} from '@job-templates/infrastructure/persistence/schemas';

const MAX_SLOTS = JOB_TEMPLATE_RULES.MAX_TEMPLATES_PER_PROFILE;
const DUPLICATE_KEY = 11000;

//? E11000 del índice de huecos (otra alta ocupó el mismo hueco a la vez), no el de un nombre repetido
const isSlotTaken = (error: unknown): boolean =>
  error instanceof mongo.MongoServerError &&
  error.code === DUPLICATE_KEY &&
  TEMPLATE_SLOT_KEY in (error.keyPattern ?? {});

@Injectable()
export class MongoDBJobTemplatesRepository
  extends BaseRepository<JobTemplateEntity, JobTemplates>
  implements JobTemplatesRepository
{
  constructor(
    @InjectModel(JobTemplates.name)
    private readonly jobTemplatesModel: Model<JobTemplates>,
  ) {
    super(jobTemplatesModel);
  }

  //#region Mappers
  /**
   * Implementación requerida por el BaseRepository (Lectura)
   */
  protected mapToDomain(jobTemplate: JobTemplates): JobTemplateEntity {
    return JobTemplateMapper.toDomain(jobTemplate);
  }

  /**
   * Implementación requerida por el BaseRepository (Escritura)
   */
  protected mapToDb(jobTemplate: JobTemplateEntity): any {
    return JobTemplateMapper.toPersistence(jobTemplate);
  }
  //#endregion

  //#region GET
  //* Un id con formato inválido (llega por la URL) es una plantilla que no existe: 404, no un CastError (500)
  async findById(id: string): Promise<JobTemplateEntity | null> {
    if (!isObjectIdOrHexString(id)) return null;
    return super.findById(id);
  }

  async exists(id: string): Promise<boolean> {
    if (!isObjectIdOrHexString(id)) return false;
    return super.exists(id);
  }

  async findByOwner(
    owner: TemplateOwnerEntity,
    pagination: PaginationType,
  ): Promise<PaginatedType<JobTemplateEntity>> {
    const FILTER = this.ownerFilter(owner);

    const [DOCUMENTS, TOTAL] = await Promise.all([
      this.jobTemplatesModel
        .find(FILTER)
        .sort({ updatedAt: -1, _id: -1 })
        .skip((pagination.page - 1) * pagination.limit)
        .limit(pagination.limit),
      this.jobTemplatesModel.countDocuments(FILTER),
    ]);

    return {
      items: DOCUMENTS.map((document) => this.mapToDomain(document)),
      total: TOTAL,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  async countByOwner(owner: TemplateOwnerEntity): Promise<number> {
    return await this.jobTemplatesModel.countDocuments(this.ownerFilter(owner));
  }

  //* Misma collation que el índice único: «gogos SABADO» encuentra «Gogós sábado»
  async findByName(owner: TemplateOwnerEntity, name: string): Promise<JobTemplateEntity | null> {
    const DOCUMENT = await this.jobTemplatesModel
      .findOne({ ...this.ownerFilter(owner), name })
      .collation(TEMPLATE_NAME_COLLATION);
    return this.mapToDomain(DOCUMENT);
  }
  //#endregion

  //#region CREATE
  /**
   * Guarda la plantilla en el primer hueco libre de su perfil (0..19). Si otra alta simultánea ocupa ese
   * hueco, el índice único la rechaza y se reintenta con el siguiente. Cada choque significa que otra alta
   * ocupó un hueco, así que como mucho hay `MAX_SLOTS` intentos.
   *
   * @returns La plantilla guardada, o `null` si el perfil ya no tiene huecos libres (límite alcanzado).
   * @throws El E11000 de un nombre repetido (lo traduce a 409 el `MongooseExceptionFilter`).
   */
  async create(jobTemplate: JobTemplateEntity): Promise<JobTemplateEntity | null> {
    const FILTER = this.ownerFilter(jobTemplate.owner);

    for (let attempt = 0; attempt < MAX_SLOTS; attempt++) {
      const USED_SLOTS = new Set<number>(await this.jobTemplatesModel.distinct('slot', FILTER));
      const FREE_SLOT = Array.from({ length: MAX_SLOTS }, (_, slot) => slot).find(
        (slot) => !USED_SLOTS.has(slot),
      );

      if (FREE_SLOT === undefined) return null;

      try {
        const DOCUMENT = await new this.jobTemplatesModel({
          ...this.mapToDb(jobTemplate),
          slot: FREE_SLOT,
        }).save();
        return this.mapToDomain(DOCUMENT);
      } catch (error) {
        if (!isSlotTaken(error)) throw error;
      }
    }

    return null;
  }
  //#endregion

  //#region UPDATE
  //* Solo el contenido: `owner` y `createdAt` no se tocan nunca (`updatedAt` lo sella Mongoose)
  async update(jobTemplate: JobTemplateEntity): Promise<JobTemplateEntity | null> {
    const JOB_TEMPLATE = await this.jobTemplatesModel.findOneAndUpdate(
      { _id: jobTemplate.id, ...this.ownerFilter(jobTemplate.owner) },
      { $set: JobTemplateMapper.toContentPersistence(jobTemplate) },
      { returnDocument: 'after', runValidators: true },
    );
    return this.mapToDomain(JOB_TEMPLATE);
  }
  //#endregion

  //#region DELETE
  //* Borrado físico: una plantilla no es pública ni tiene postulaciones
  async delete(jobTemplate: JobTemplateEntity): Promise<boolean> {
    const RESULT = await this.jobTemplatesModel.deleteOne({
      _id: jobTemplate.id,
      ...this.ownerFilter(jobTemplate.owner),
    });
    return RESULT.deletedCount === 1;
  }
  //#endregion

  //#region Helpers
  //! El perfil exacto: `businessProfileId: null` deja fuera las plantillas de empresa del mismo usuario
  private ownerFilter(owner: TemplateOwnerEntity): QueryFilter<JobTemplates> {
    const OWNER = JobTemplateMapper.ownerToPersistence(owner);

    return {
      'owner.userId': OWNER.userId,
      'owner.profileType': OWNER.profileType,
      'owner.businessProfileId': OWNER.businessProfileId,
    };
  }
  //#endregion
}
