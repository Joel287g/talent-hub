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
  JobOfferEntity,
  JobPositionEntity,
  JobScheduleEntity,
  MealsAllowanceEntity,
  PublisherEntity,
  PublisherInterface,
} from '@jobs/domain/entities';
import {
  JobOfferStatusEnum,
  MealsAllowanceUnitEnum,
  MealsEnum,
  VenueTypeEnum,
} from '@jobs/domain/enums';
import { toCalendarDate } from '@jobs/domain/helpers';
import {
  JobBenefits,
  JobOffers,
  JobPosition,
  JobSchedule,
  Publisher,
} from '@jobs/infrastructure/persistence/schemas';

//#region Respuestas HTTP
//* Los días van como `YYYY-MM-DD` (igual que en el body) y los importes en céntimos
export interface JobSessionResponse {
  date: string;
  startTime: string;
  endTime: string;
}

export interface JobScheduleResponse {
  timezone: string;
  sameHoursEveryDay: boolean;
  startDate: string;
  endDate: string;
  sessions: JobSessionResponse[];
}

export interface JobPositionResponse {
  id: string;
  specialty: SpecialtyEnum;
  danceStyles: DanceStyleEnum[];
  quantity: number;
  pay: MoneyInterface;
}

export interface JobBenefitsResponse {
  maxFuelAllowance: MoneyInterface | null;
  accommodation: boolean;
  meals: MealsEnum;
  mealsAllowance: { amount: MoneyInterface; unit: MealsAllowanceUnitEnum } | null;
  costume: CostumeInterface;
}

export interface JobOfferResponse {
  id: string;
  publisher: PublisherInterface;
  title: string;
  description: string;
  requirements: string | null;
  venueType: VenueTypeEnum;
  venueName: string | null;
  address: AddressInterface;
  schedule: JobScheduleResponse;
  positions: JobPositionResponse[];
  benefits: JobBenefitsResponse;
  status: JobOfferStatusEnum;
  publishedAt: Date;
  expiresAt: Date;
  renewedAt: Date | null;
  cancelledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
//#endregion

export class JobOfferMapper {
  /**
   * Transforma el documento crudo de MongoDB a una Entidad de Dominio pura.
   */
  public static toDomain(jobOffer: JobOffers): JobOfferEntity;
  public static toDomain(jobOffer: JobOffers | null): JobOfferEntity | null {
    if (!jobOffer) return null;

    return new JobOfferEntity({
      id: jobOffer._id.toString(),
      publisher: JobOfferMapper.publisherToDomain(jobOffer.publisher),
      title: jobOffer.title,
      description: jobOffer.description,
      requirements: jobOffer.requirements ?? null,
      venueType: jobOffer.venueType,
      venueName: jobOffer.venueName ?? null,
      address: AddresMapper.toDomain(jobOffer.address),
      schedule: JobOfferMapper.scheduleToDomain(jobOffer.schedule),
      positions: jobOffer.positions.map((position) => JobOfferMapper.positionToDomain(position)),
      benefits: JobOfferMapper.benefitsToDomain(jobOffer.benefits),
      status: jobOffer.status,
      publishedAt: jobOffer.publishedAt,
      expiresAt: jobOffer.expiresAt,
      renewedAt: jobOffer.renewedAt ?? null,
      cancelledAt: jobOffer.cancelledAt ?? null,
      createdAt: jobOffer.createdAt,
      updatedAt: jobOffer.updatedAt,
    });
  }

  /**
   * Transforma la Entidad de Dominio pura en un objeto plano que Mongoose pueda guardar.
   */
  public static toPersistence(jobOffer: JobOfferEntity): Record<string, any> {
    const BENEFITS = jobOffer.benefits;

    return {
      _id: jobOffer.id ? new Types.ObjectId(jobOffer.id) : new Types.ObjectId(),
      publisher: {
        userId: new Types.ObjectId(jobOffer.publisher.userId),
        profileType: jobOffer.publisher.profileType,
        businessProfileId: jobOffer.publisher.businessProfileId
          ? new Types.ObjectId(jobOffer.publisher.businessProfileId)
          : null,
      },
      title: jobOffer.title,
      description: jobOffer.description,
      requirements: jobOffer.requirements,
      venueType: jobOffer.venueType,
      venueName: jobOffer.venueName,
      address: AddresMapper.toPersistence(jobOffer.address),
      schedule: {
        timezone: jobOffer.schedule.timezone,
        sameHoursEveryDay: jobOffer.schedule.sameHoursEveryDay,
        startDate: jobOffer.schedule.startDate,
        endDate: jobOffer.schedule.endDate,
        sessions: jobOffer.schedule.sessions.map((session) => ({
          date: session.date,
          startTime: session.startTime,
          endTime: session.endTime,
        })),
      },
      positions: jobOffer.positions.map((position) => ({
        _id: position.id ? new Types.ObjectId(position.id) : new Types.ObjectId(),
        specialty: position.specialty,
        danceStyles: position.danceStyles,
        quantity: position.quantity,
        pay: MoneyMapper.toPersistence(position.pay),
      })),
      benefits: {
        maxFuelAllowance: BENEFITS.maxFuelAllowance
          ? MoneyMapper.toPersistence(BENEFITS.maxFuelAllowance)
          : null,
        accommodation: BENEFITS.accommodation,
        meals: BENEFITS.meals,
        mealsAllowance: BENEFITS.mealsAllowance
          ? {
              amount: MoneyMapper.toPersistence(BENEFITS.mealsAllowance.amount),
              unit: BENEFITS.mealsAllowance.unit,
            }
          : null,
        costume: {
          provided: BENEFITS.costume.provided,
          dressCode: BENEFITS.costume.dressCode,
        },
      },
      status: jobOffer.status,
      publishedAt: jobOffer.publishedAt,
      expiresAt: jobOffer.expiresAt,
      renewedAt: jobOffer.renewedAt,
      cancelledAt: jobOffer.cancelledAt,
      createdAt: jobOffer.createdAt,
      updatedAt: jobOffer.updatedAt,
    };
  }

  /**
   * Transforma la Entidad de Dominio pura en un objeto plano para la respuesta HTTP (sin prefijos `_`).
   */
  public static toResponse(jobOffer: JobOfferEntity): JobOfferResponse {
    const BENEFITS = jobOffer.benefits;

    return {
      id: jobOffer.id,
      publisher: {
        userId: jobOffer.publisher.userId,
        profileType: jobOffer.publisher.profileType,
        businessProfileId: jobOffer.publisher.businessProfileId,
      },
      title: jobOffer.title,
      description: jobOffer.description,
      requirements: jobOffer.requirements,
      venueType: jobOffer.venueType,
      venueName: jobOffer.venueName,
      address: AddresMapper.toResponse(jobOffer.address),
      schedule: {
        timezone: jobOffer.schedule.timezone,
        sameHoursEveryDay: jobOffer.schedule.sameHoursEveryDay,
        startDate: toCalendarDate(jobOffer.schedule.startDate),
        endDate: toCalendarDate(jobOffer.schedule.endDate),
        sessions: jobOffer.schedule.sessions.map((session) => ({
          date: session.day,
          startTime: session.startTime,
          endTime: session.endTime,
        })),
      },
      positions: jobOffer.positions.map((position) => ({
        id: position.id,
        specialty: position.specialty,
        danceStyles: position.danceStyles,
        quantity: position.quantity,
        pay: MoneyMapper.toResponse(position.pay),
      })),
      benefits: {
        maxFuelAllowance: BENEFITS.maxFuelAllowance
          ? MoneyMapper.toResponse(BENEFITS.maxFuelAllowance)
          : null,
        accommodation: BENEFITS.accommodation,
        meals: BENEFITS.meals,
        mealsAllowance: BENEFITS.mealsAllowance
          ? {
              amount: MoneyMapper.toResponse(BENEFITS.mealsAllowance.amount),
              unit: BENEFITS.mealsAllowance.unit,
            }
          : null,
        costume: {
          provided: BENEFITS.costume.provided,
          dressCode: BENEFITS.costume.dressCode,
        },
      },
      status: jobOffer.status,
      publishedAt: jobOffer.publishedAt,
      expiresAt: jobOffer.expiresAt,
      renewedAt: jobOffer.renewedAt,
      cancelledAt: jobOffer.cancelledAt,
      createdAt: jobOffer.createdAt,
      updatedAt: jobOffer.updatedAt,
    };
  }

  public static toPaginatedResponse(
    page: PaginatedType<JobOfferEntity>,
  ): PaginatedType<JobOfferResponse> {
    return {
      items: page.items.map((jobOffer) => JobOfferMapper.toResponse(jobOffer)),
      total: page.total,
      page: page.page,
      limit: page.limit,
    };
  }

  //#region Subdocumentos
  private static publisherToDomain(publisher: Publisher): PublisherEntity {
    return new PublisherEntity({
      userId: publisher.userId.toString(),
      profileType: publisher.profileType as ProfileTypeEnum,
      businessProfileId: publisher.businessProfileId?.toString() ?? null,
    });
  }

  private static scheduleToDomain(schedule: JobSchedule): JobScheduleEntity {
    return new JobScheduleEntity({
      timezone: schedule.timezone,
      sameHoursEveryDay: schedule.sameHoursEveryDay,
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      sessions: schedule.sessions.map((session) => ({
        date: session.date,
        startTime: session.startTime,
        endTime: session.endTime,
      })),
    });
  }

  private static positionToDomain(position: JobPosition): JobPositionEntity {
    return new JobPositionEntity({
      id: position._id.toString(),
      specialty: position.specialty,
      danceStyles: position.danceStyles ?? [],
      quantity: position.quantity,
      pay: MoneyMapper.toDomain(position.pay),
    });
  }

  private static benefitsToDomain(benefits: JobBenefits): JobBenefitsEntity {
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
  //#endregion
}
