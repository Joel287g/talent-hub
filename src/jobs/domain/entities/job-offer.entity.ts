//? Imports de usuario
import { AddressEntity, AddressInterface } from '@common/domain/entities';

import { JOB_OFFER_RULES } from '@jobs/domain/constants';
import {
  CreateJobBenefitsType,
  JobBenefitsEntity,
  JobBenefitsInterface,
} from '@jobs/domain/entities/job-benefits.entity';
import {
  CreateJobPositionType,
  JobPositionEntity,
  JobPositionInterface,
} from '@jobs/domain/entities/job-position.entity';
import {
  CreateJobScheduleType,
  JobScheduleEntity,
  JobScheduleInterface,
} from '@jobs/domain/entities/job-schedule.entity';
import { PublisherEntity, PublisherInterface } from '@jobs/domain/entities/publisher.entity';
import { JobOfferStatusEnum, VenueTypeEnum } from '@jobs/domain/enums';
import { JobErrors } from '@jobs/domain/exceptions';
import { addDays } from '@jobs/domain/helpers';

export interface JobOfferInterface {
  id?: string | null;
  publisher: PublisherInterface;
  title: string;
  description: string;
  requirements?: string | null;
  venueType: VenueTypeEnum;
  venueName?: string | null;
  address: AddressInterface;
  schedule: JobScheduleInterface;
  positions: JobPositionInterface[];
  benefits: JobBenefitsInterface;
  status: JobOfferStatusEnum;
  publishedAt: Date;
  expiresAt: Date;
  renewedAt?: Date | null;
  cancelledAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

//* Body de la oferta: el publicador y los campos de control los pone el backend, nunca el cliente
export type CreateJobOfferType = Omit<
  JobOfferInterface,
  | 'id' //\
  | 'publisher'
  | 'schedule'
  | 'positions'
  | 'benefits'
  | 'status'
  | 'publishedAt'
  | 'expiresAt'
  | 'renewedAt'
  | 'cancelledAt'
  | 'createdAt'
  | 'updatedAt'
> & {
  schedule: CreateJobScheduleType;
  positions: CreateJobPositionType[];
  benefits: CreateJobBenefitsType;
};

/**
 * Oferta de empleo. **Inmutable una vez creada** (protege a los artistas que se postulan):
 * no hay métodos que cambien su contenido, solo `renew()` y `cancel()`, que tocan los campos de control.
 */
export class JobOfferEntity {
  private readonly _id: string | null;
  private readonly _publisher: PublisherEntity;
  private readonly _title: string;
  private readonly _description: string;
  private readonly _requirements: string | null;
  private readonly _venueType: VenueTypeEnum;
  private readonly _venueName: string | null;
  private readonly _address: AddressEntity;
  private readonly _schedule: JobScheduleEntity;
  private readonly _positions: JobPositionEntity[];
  private readonly _benefits: JobBenefitsEntity;
  //* Campos de control: los únicos que cambian tras crearla (`renew`, `cancel`)
  private _status: JobOfferStatusEnum;
  private readonly _publishedAt: Date;
  private _expiresAt: Date;
  private _renewedAt: Date | null;
  private _cancelledAt: Date | null;
  private readonly _createdAt: Date;
  private readonly _updatedAt: Date;

  //#region Constructor
  constructor(jobOffer: JobOfferInterface) {
    this._id = jobOffer.id ?? null;
    this._publisher =
      jobOffer.publisher instanceof PublisherEntity
        ? jobOffer.publisher
        : new PublisherEntity(jobOffer.publisher);
    this._title = jobOffer.title;
    this._description = jobOffer.description;
    this._requirements = jobOffer.requirements ?? null;
    this._venueType = jobOffer.venueType;
    this._venueName = jobOffer.venueName ?? null;
    this._address =
      jobOffer.address instanceof AddressEntity
        ? jobOffer.address
        : new AddressEntity(jobOffer.address);
    this._schedule =
      jobOffer.schedule instanceof JobScheduleEntity
        ? jobOffer.schedule
        : new JobScheduleEntity(jobOffer.schedule);
    this._positions = jobOffer.positions.map((position) =>
      position instanceof JobPositionEntity ? position : new JobPositionEntity(position),
    );
    this._benefits =
      jobOffer.benefits instanceof JobBenefitsEntity
        ? jobOffer.benefits
        : new JobBenefitsEntity(jobOffer.benefits);
    this._status = jobOffer.status;
    this._publishedAt = jobOffer.publishedAt;
    this._expiresAt = jobOffer.expiresAt;
    this._renewedAt = jobOffer.renewedAt ?? null;
    this._cancelledAt = jobOffer.cancelledAt ?? null;
    this._createdAt = jobOffer.createdAt ?? new Date();
    this._updatedAt = jobOffer.updatedAt ?? new Date();
  }
  //#endregion

  //#region Getters
  public get id(): string | null {
    return this._id;
  }

  public get publisher(): PublisherEntity {
    return this._publisher;
  }

  public get title(): string {
    return this._title;
  }

  public get description(): string {
    return this._description;
  }

  public get requirements(): string | null {
    return this._requirements;
  }

  public get venueType(): VenueTypeEnum {
    return this._venueType;
  }

  public get venueName(): string | null {
    return this._venueName;
  }

  public get address(): AddressEntity {
    return this._address;
  }

  public get schedule(): JobScheduleEntity {
    return this._schedule;
  }

  public get positions(): JobPositionEntity[] {
    return this._positions;
  }

  public get benefits(): JobBenefitsEntity {
    return this._benefits;
  }

  public get status(): JobOfferStatusEnum {
    return this._status;
  }

  public get publishedAt(): Date {
    return this._publishedAt;
  }

  public get expiresAt(): Date {
    return this._expiresAt;
  }

  public get renewedAt(): Date | null {
    return this._renewedAt;
  }

  public get cancelledAt(): Date | null {
    return this._cancelledAt;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }

  public get isCancelled(): boolean {
    return this._status === JobOfferStatusEnum.CANCELLED;
  }
  //#endregion

  //#region Methods
  public isPublishedBy(userId: string): boolean {
    return this._publisher.isUser(userId);
  }

  //* Sale en el listado público: publicada y sin caducar (la caducidad no es un estado, se calcula)
  public isPublic(now: Date = new Date()): boolean {
    return !this.isCancelled && this._expiresAt.getTime() > now.getTime();
  }

  //* Por su id la ve todo el mundo mientras es pública, y siempre quien la publicó
  //TODO: Quienes se postularon también la verán (caducada o cancelada) cuando existan las postulaciones
  public isVisibleTo(userId: string, now: Date = new Date()): boolean {
    return this.isPublic(now) || this.isPublishedBy(userId);
  }

  public hasStarted(now: Date = new Date()): boolean {
    return this._schedule.hasStarted(now);
  }

  /**
   * Vuelve a dar los días de publicación a la misma oferta (conserva sus postulaciones).
   * Solo cambia `expiresAt` y `renewedAt`.
   *
   * @param {string} userId - Usuario que la renueva.
   * @throws {BaseException} 403 si no es quien la publicó; 409 si está cancelada o el trabajo ya ha empezado.
   */
  public renew(userId: string, now: Date = new Date()): void {
    if (!this.isPublishedBy(userId)) {
      throw JobErrors.notOwner('JOBS-DOM-ENT-JOB_OFFE-001');
    }

    if (this.isCancelled) {
      throw JobErrors.alreadyCancelled('JOBS-DOM-ENT-JOB_OFFE-002');
    }

    if (this.hasStarted(now)) {
      throw JobErrors.alreadyStarted('JOBS-DOM-ENT-JOB_OFFE-003');
    }

    this._expiresAt = JobOfferEntity.calculateExpiresAt(now, this._schedule);
    this._renewedAt = now;
  }

  /**
   * Borrado lógico: la oferta pasa a `CANCELLED` y se conserva para quienes ya se postularon.
   * Solo cambia `status` y `cancelledAt`.
   *
   * @param {string} userId - Usuario que la elimina.
   * @throws {BaseException} 403 si no es quien la publicó; 409 si ya estaba cancelada.
   */
  public cancel(userId: string, now: Date = new Date()): void {
    if (!this.isPublishedBy(userId)) {
      throw JobErrors.notOwner('JOBS-DOM-ENT-JOB_OFFE-004');
    }

    if (this.isCancelled) {
      throw JobErrors.alreadyCancelled('JOBS-DOM-ENT-JOB_OFFE-005');
    }

    this._status = JobOfferStatusEnum.CANCELLED;
    this._cancelledAt = now;
  }
  //#endregion

  //#region Methods static
  //* Publicación (o renovación) + 14 días, o el inicio del trabajo si llega antes
  private static calculateExpiresAt(from: Date, schedule: JobScheduleEntity): Date {
    const PUBLICATION_END = addDays(from, JOB_OFFER_RULES.PUBLICATION_DAYS);

    return PUBLICATION_END.getTime() < schedule.startsAt.getTime()
      ? PUBLICATION_END
      : schedule.startsAt;
  }

  /**
   * Crea y publica una oferta (sin borradores) validando todas sus reglas de integridad.
   *
   * @param {CreateJobOfferType} jobOffer - Body de la oferta.
   * @param {PublisherEntity} publisher - Sale del perfil activo del usuario (`PublisherEntity.fromActiveProfile`).
   * @param {Date} now - Instante de publicación.
   * @throws {BaseException} 400 `JOB-INVALID_SCHEDULE` | `JOB-INVALID_POSITIONS` | `JOB-INVALID_BENEFITS`.
   */
  public static create(
    jobOffer: CreateJobOfferType,
    publisher: PublisherEntity,
    now: Date = new Date(),
  ): JobOfferEntity {
    if (
      jobOffer.positions.length < 1 ||
      jobOffer.positions.length > JOB_OFFER_RULES.MAX_POSITIONS
    ) {
      throw JobErrors.invalidPositions('JOBS-DOM-ENT-JOB_OFFE-006');
    }

    const SCHEDULE = JobScheduleEntity.create(jobOffer.schedule, now);

    return new JobOfferEntity({
      publisher,
      title: jobOffer.title,
      description: jobOffer.description,
      requirements: jobOffer.requirements ?? null,
      venueType: jobOffer.venueType,
      venueName: jobOffer.venueName ?? null,
      address: AddressEntity.create(jobOffer.address),
      schedule: SCHEDULE,
      positions: jobOffer.positions.map((position) => JobPositionEntity.create(position)),
      benefits: JobBenefitsEntity.create(jobOffer.benefits),
      status: JobOfferStatusEnum.PUBLISHED,
      publishedAt: now,
      expiresAt: JobOfferEntity.calculateExpiresAt(now, SCHEDULE),
      renewedAt: null,
      cancelledAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }
  //#endregion
}
