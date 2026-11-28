//? Imports de codigo
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isObjectIdOrHexString, Model, QueryFilter, Types } from 'mongoose';

//? Imports de usuario
import { PaginatedType, PaginationType } from '@common/domain/interfaces';
import { BaseRepository } from '@common/repositories';

import { JobOfferEntity } from '@jobs/domain/entities';
import { JobOfferStatusEnum } from '@jobs/domain/enums';
import { FindPublicJobOffersType, JobOffersRepository } from '@jobs/domain/repositories';
import { JobOfferMapper } from '@jobs/infrastructure/persistence/job-offer.mapper';
import { JobOffers } from '@jobs/infrastructure/persistence/schemas';

//* Búsqueda de la ciudad sin distinguir mayúsculas ni tildes ("malaga" encuentra "Málaga")
const CITY_COLLATION = { locale: 'es', strength: 1 };

@Injectable()
export class MongoDBJobOffersRepository
  extends BaseRepository<JobOfferEntity, JobOffers>
  implements JobOffersRepository
{
  constructor(
    @InjectModel(JobOffers.name)
    private readonly jobOffersModel: Model<JobOffers>,
  ) {
    super(jobOffersModel);
  }

  //#region Mappers
  /**
   * Implementación requerida por el BaseRepository (Lectura)
   */
  protected mapToDomain(jobOffer: JobOffers): JobOfferEntity {
    return JobOfferMapper.toDomain(jobOffer);
  }

  /**
   * Implementación requerida por el BaseRepository (Escritura)
   */
  protected mapToDb(jobOffer: JobOfferEntity): any {
    return JobOfferMapper.toPersistence(jobOffer);
  }
  //#endregion

  //#region GET
  //* Un id con formato inválido (llega por la URL) es una oferta que no existe: 404, no un CastError (500)
  async findById(id: string): Promise<JobOfferEntity | null> {
    if (!isObjectIdOrHexString(id)) return null;
    return super.findById(id);
  }

  async exists(id: string): Promise<boolean> {
    if (!isObjectIdOrHexString(id)) return false;
    return super.exists(id);
  }

  async findPublic(query: FindPublicJobOffersType): Promise<PaginatedType<JobOfferEntity>> {
    const FILTER: QueryFilter<JobOffers> = {
      status: JobOfferStatusEnum.PUBLISHED,
      expiresAt: { $gt: query.now },
    };

    if (query.city) FILTER['address.city'] = query.city;
    if (query.venueType) FILTER.venueType = query.venueType;
    if (query.from) FILTER['schedule.startDate'] = { $gte: query.from };
    if (query.to) FILTER['schedule.endDate'] = { $lte: query.to };

    //* Especialidad y estilo en el mismo puesto. Un puesto sin estilos acepta cualquiera
    if (query.specialty || query.danceStyle) {
      FILTER.positions = {
        $elemMatch: {
          ...(query.specialty && { specialty: query.specialty }),
          ...(query.danceStyle && {
            $or: [{ danceStyles: query.danceStyle }, { danceStyles: { $size: 0 } }],
          }),
        },
      };
    }

    //TODO: Ordenar por la última publicación (renovación incluida) si se decide que las renovadas suban
    return await this.paginate(FILTER, { publishedAt: -1, _id: -1 }, query);
  }

  async findByPublisher(
    userId: string,
    pagination: PaginationType,
  ): Promise<PaginatedType<JobOfferEntity>> {
    return await this.paginate(
      { 'publisher.userId': new Types.ObjectId(userId) },
      { createdAt: -1, _id: -1 },
      pagination,
    );
  }
  //#endregion

  //#region UPDATE
  //! Solo los campos de control y solo si sigue PUBLISHED: si otra petición la canceló, devuelve `null`
  async renew(jobOffer: JobOfferEntity): Promise<JobOfferEntity | null> {
    const JOB_OFFER = await this.jobOffersModel.findOneAndUpdate(
      { _id: jobOffer.id, status: JobOfferStatusEnum.PUBLISHED },
      { $set: { expiresAt: jobOffer.expiresAt, renewedAt: jobOffer.renewedAt } },
      { returnDocument: 'after', runValidators: true },
    );
    return this.mapToDomain(JOB_OFFER);
  }

  //* Borrado lógico: nunca `deleteOne` (el schema lo bloquea)
  async cancel(jobOffer: JobOfferEntity): Promise<JobOfferEntity | null> {
    const JOB_OFFER = await this.jobOffersModel.findOneAndUpdate(
      { _id: jobOffer.id, status: JobOfferStatusEnum.PUBLISHED },
      { $set: { status: jobOffer.status, cancelledAt: jobOffer.cancelledAt } },
      { returnDocument: 'after', runValidators: true },
    );
    return this.mapToDomain(JOB_OFFER);
  }
  //#endregion

  //#region Helpers
  private async paginate(
    filter: QueryFilter<JobOffers>,
    sort: Record<string, 1 | -1>,
    pagination: PaginationType,
  ): Promise<PaginatedType<JobOfferEntity>> {
    const [DOCUMENTS, TOTAL] = await Promise.all([
      this.jobOffersModel
        .find(filter)
        .collation(CITY_COLLATION)
        .sort(sort)
        .skip((pagination.page - 1) * pagination.limit)
        .limit(pagination.limit),
      this.jobOffersModel.countDocuments(filter).collation(CITY_COLLATION),
    ]);

    return {
      items: DOCUMENTS.map((document) => this.mapToDomain(document)),
      total: TOTAL,
      page: pagination.page,
      limit: pagination.limit,
    };
  }
  //#endregion
}
