//? Imports de codigo
import { Types } from 'mongoose';

//? Imports de usuario
import { AddressInterface, MoneyInterface } from '@common/domain/entities';
import { PaginatedType } from '@common/domain/interfaces';
import { AddresMapper, MoneyMapper } from '@common/infrastructure/persistence';

import { DanceStyleEnum, ProfileTypeEnum, SpecialtyEnum } from '@users/domain/enums';

import {
  CostumeEntity,
  CostumeInterface,
  JobBenefitsEntity,
  JobPositionEntity,
  MealsAllowanceEntity,
} from '@jobs/domain/entities';
import { MealsAllowanceUnitEnum, MealsEnum, VenueTypeEnum } from '@jobs/domain/enums';

import {
  JobTemplateEntity,
  TemplateOwnerEntity,
  TemplateOwnerInterface,
  TemplateScheduleEntity,
  TemplateScheduleInterface,
} from '@job-templates/domain/entities';
import {
  JobTemplates,
  TemplateBenefits,
  TemplateOwner,
  TemplatePosition,
  TemplateSchedule,
} from '@job-templates/infrastructure/persistence/schemas';

//#region Respuestas HTTP
//* Mismo formato que el body de `POST /job-offers`, para que el cliente precargue el formulario tal cual
export interface TemplatePositionResponse {
  specialty: SpecialtyEnum;
  danceStyles: DanceStyleEnum[];
  quantity: number;
  pay: MoneyInterface;
}

export interface TemplateBenefitsResponse {
  maxFuelAllowance: MoneyInterface | null;
  accommodation: boolean;
  meals: MealsEnum;
  mealsAllowance: { amount: MoneyInterface; unit: MealsAllowanceUnitEnum } | null;
  costume: CostumeInterface;
}

export interface JobTemplateResponse {
  id: string;
  owner: TemplateOwnerInterface;
  name: string;
  title: string | null;
  description: string | null;
  requirements: string | null;
  venueType: VenueTypeEnum | null;
  venueName: string | null;
  address: AddressInterface | null;
  schedule: TemplateScheduleInterface | null;
  positions: TemplatePositionResponse[];
  benefits: TemplateBenefitsResponse | null;
  createdAt: Date;
  updatedAt: Date;
}
//#endregion

export class JobTemplateMapper {
  /**
   * Transforma el documento crudo de MongoDB a una Entidad de Dominio pura.
   */
  public static toDomain(jobTemplate: JobTemplates): JobTemplateEntity;
  public static toDomain(jobTemplate: JobTemplates | null): JobTemplateEntity | null {
    if (!jobTemplate) return null;

    return new JobTemplateEntity({
      id: jobTemplate._id.toString(),
      owner: JobTemplateMapper.ownerToDomain(jobTemplate.owner),
      name: jobTemplate.name,
      title: jobTemplate.title ?? null,
      description: jobTemplate.description ?? null,
      requirements: jobTemplate.requirements ?? null,
      venueType: jobTemplate.venueType ?? null,
      venueName: jobTemplate.venueName ?? null,
      address: jobTemplate.address ? AddresMapper.toDomain(jobTemplate.address) : null,
      schedule: jobTemplate.schedule
        ? JobTemplateMapper.scheduleToDomain(jobTemplate.schedule)
        : null,
      positions: (jobTemplate.positions ?? []).map((position) =>
        JobTemplateMapper.positionToDomain(position),
      ),
      benefits: jobTemplate.benefits
        ? JobTemplateMapper.benefitsToDomain(jobTemplate.benefits)
        : null,
      createdAt: jobTemplate.createdAt,
      updatedAt: jobTemplate.updatedAt,
    });
  }

  /**
   * Transforma la Entidad de Dominio pura en un objeto plano que Mongoose pueda guardar (alta).
   */
  public static toPersistence(jobTemplate: JobTemplateEntity): Record<string, any> {
    return {
      _id: jobTemplate.id ? new Types.ObjectId(jobTemplate.id) : new Types.ObjectId(),
      owner: JobTemplateMapper.ownerToPersistence(jobTemplate.owner),
      ...JobTemplateMapper.toContentPersistence(jobTemplate),
      createdAt: jobTemplate.createdAt,
      updatedAt: jobTemplate.updatedAt,
    };
  }

  /**
   * Campos de contenido (todo menos `owner`, `_id` y las fechas): el `$set` de una edición.
   */
  public static toContentPersistence(jobTemplate: JobTemplateEntity): Record<string, any> {
    return {
      name: jobTemplate.name,
      title: jobTemplate.title,
      description: jobTemplate.description,
      requirements: jobTemplate.requirements,
      venueType: jobTemplate.venueType,
      venueName: jobTemplate.venueName,
      address: jobTemplate.address ? AddresMapper.toPersistence(jobTemplate.address) : null,
      schedule: jobTemplate.schedule
        ? JobTemplateMapper.scheduleToPlain(jobTemplate.schedule)
        : null,
      positions: jobTemplate.positions.map((position) => ({
        specialty: position.specialty,
        danceStyles: position.danceStyles,
        quantity: position.quantity,
        pay: MoneyMapper.toPersistence(position.pay),
      })),
      benefits: jobTemplate.benefits
        ? JobTemplateMapper.benefitsToPlain(jobTemplate.benefits, MoneyMapper.toPersistence)
        : null,
    };
  }

  /**
   * Filtro del perfil dueño exacto (usuario + tipo + empresa), con los ids como `ObjectId`.
   */
  public static ownerToPersistence(owner: TemplateOwnerEntity): Record<string, any> {
    return {
      userId: new Types.ObjectId(owner.userId),
      profileType: owner.profileType,
      businessProfileId: owner.businessProfileId
        ? new Types.ObjectId(owner.businessProfileId)
        : null,
    };
  }

  /**
   * Transforma la Entidad de Dominio pura en un objeto plano para la respuesta HTTP (sin prefijos `_`).
   */
  public static toResponse(jobTemplate: JobTemplateEntity): JobTemplateResponse {
    return {
      id: jobTemplate.id,
      owner: {
        userId: jobTemplate.owner.userId,
        profileType: jobTemplate.owner.profileType,
        businessProfileId: jobTemplate.owner.businessProfileId,
      },
      name: jobTemplate.name,
      title: jobTemplate.title,
      description: jobTemplate.description,
      requirements: jobTemplate.requirements,
      venueType: jobTemplate.venueType,
      venueName: jobTemplate.venueName,
      address: jobTemplate.address ? AddresMapper.toResponse(jobTemplate.address) : null,
      schedule: jobTemplate.schedule
        ? JobTemplateMapper.scheduleToPlain(jobTemplate.schedule)
        : null,
      positions: jobTemplate.positions.map((position) => ({
        specialty: position.specialty,
        danceStyles: position.danceStyles,
        quantity: position.quantity,
        pay: MoneyMapper.toResponse(position.pay),
      })),
      benefits: jobTemplate.benefits
        ? (JobTemplateMapper.benefitsToPlain(
            jobTemplate.benefits,
            MoneyMapper.toResponse,
          ) as TemplateBenefitsResponse)
        : null,
      createdAt: jobTemplate.createdAt,
      updatedAt: jobTemplate.updatedAt,
    };
  }

  public static toPaginatedResponse(
    page: PaginatedType<JobTemplateEntity>,
  ): PaginatedType<JobTemplateResponse> {
    return {
      items: page.items.map((jobTemplate) => JobTemplateMapper.toResponse(jobTemplate)),
      total: page.total,
      page: page.page,
      limit: page.limit,
    };
  }

  //#region Subdocumentos
  private static ownerToDomain(owner: TemplateOwner): TemplateOwnerEntity {
    return new TemplateOwnerEntity({
      userId: owner.userId.toString(),
      profileType: owner.profileType as ProfileTypeEnum,
      businessProfileId: owner.businessProfileId?.toString() ?? null,
    });
  }

  private static scheduleToDomain(schedule: TemplateSchedule): TemplateScheduleEntity {
    return new TemplateScheduleEntity({
      timezone: schedule.timezone,
      startTime: schedule.startTime ?? null,
      endTime: schedule.endTime ?? null,
    });
  }

  private static scheduleToPlain(schedule: TemplateScheduleEntity): TemplateScheduleInterface {
    return {
      timezone: schedule.timezone,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
    };
  }

  //* Sin id: los puestos de una plantilla no se referencian (cada oferta creada genera los suyos)
  private static positionToDomain(position: TemplatePosition): JobPositionEntity {
    return new JobPositionEntity({
      specialty: position.specialty,
      danceStyles: position.danceStyles ?? [],
      quantity: position.quantity,
      pay: MoneyMapper.toDomain(position.pay),
    });
  }

  private static benefitsToDomain(benefits: TemplateBenefits): JobBenefitsEntity {
    return new JobBenefitsEntity({
      maxFuelAllowance: benefits.maxFuelAllowance
        ? MoneyMapper.toDomain(benefits.maxFuelAllowance)
        : null,
      accommodation: benefits.accommodation,
      meals: benefits.meals,
      mealsAllowance: benefits.mealsAllowance
        ? new MealsAllowanceEntity({
            amount: MoneyMapper.toDomain(benefits.mealsAllowance.amount),
            unit: benefits.mealsAllowance.unit,
          })
        : null,
      costume: new CostumeEntity({
        provided: benefits.costume.provided,
        dressCode: benefits.costume.dressCode ?? null,
      }),
    });
  }

  //* Misma forma para guardar y para responder: solo cambia cómo se escribe el importe
  private static benefitsToPlain(
    benefits: JobBenefitsEntity,
    money: (amount: JobBenefitsEntity['maxFuelAllowance']) => Record<string, any>,
  ): Record<string, any> {
    return {
      maxFuelAllowance: benefits.maxFuelAllowance ? money(benefits.maxFuelAllowance) : null,
      accommodation: benefits.accommodation,
      meals: benefits.meals,
      mealsAllowance: benefits.mealsAllowance
        ? { amount: money(benefits.mealsAllowance.amount), unit: benefits.mealsAllowance.unit }
        : null,
      costume: {
        provided: benefits.costume.provided,
        dressCode: benefits.costume.dressCode,
      },
    };
  }
  //#endregion
}
