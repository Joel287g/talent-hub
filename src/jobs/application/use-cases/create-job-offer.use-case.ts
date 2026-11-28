//? Imports de codigo
import { Inject, Injectable } from '@nestjs/common';

//? Imports de usuario
import { UserEntity } from '@users/domain/entities';

import { CreateJobOfferDto, CreateJobScheduleDto } from '@jobs/application/dtos';
import { CreateJobScheduleType, JobOfferEntity, PublisherEntity } from '@jobs/domain/entities';
import { JOB_OFFERS_REPOSITORY, JobOffersRepository } from '@jobs/domain/repositories';

@Injectable()
export class CreateJobOfferUseCase {
  constructor(
    @Inject(JOB_OFFERS_REPOSITORY)
    private readonly jobOffersRepository: JobOffersRepository,
  ) {}

  //? El DTO trae los campos de las dos formas como opcionales: la entidad recibe solo los de la forma elegida
  private static toSchedule(schedule: CreateJobScheduleDto): CreateJobScheduleType {
    if (schedule.sameHoursEveryDay) {
      return {
        timezone: schedule.timezone,
        sameHoursEveryDay: true,
        startDate: schedule.startDate,
        endDate: schedule.endDate,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      };
    }

    return {
      timezone: schedule.timezone,
      sameHoursEveryDay: false,
      sessions: schedule.sessions,
    };
  }

  /**
   * Publica una oferta con el perfil activo del usuario (sin borradores).
   *
   * @param {UserEntity} user - Usuario autenticado: su perfil activo es el publicador.
   * @param {CreateJobOfferDto} payload - Body de la oferta, validado y saneado.
   * @returns {Promise<JobOfferEntity>} Oferta publicada.
   * @throws {BaseException} 400 si el horario, los puestos o los beneficios no cumplen las reglas;
   * 404 si el perfil activo no existe.
   */
  public async execute(user: UserEntity, payload: CreateJobOfferDto): Promise<JobOfferEntity> {
    const PUBLISHER = PublisherEntity.fromActiveProfile(user);
    const JOB_OFFER = JobOfferEntity.create(
      { ...payload, schedule: CreateJobOfferUseCase.toSchedule(payload.schedule) },
      PUBLISHER,
    );

    return await this.jobOffersRepository.create(JOB_OFFER);
  }
}
