//? Imports de usuario
import { AddressEntity, AddressInterface } from '@common/domain/entities';

import { JOB_OFFER_RULES } from '@jobs/domain/constants';
import {
  CreateJobBenefitsType,
  CreateJobPositionType,
  JobBenefitsEntity,
  JobBenefitsInterface,
  JobOfferEntity,
  JobPositionEntity,
  JobPositionInterface,
} from '@jobs/domain/entities';
import { VenueTypeEnum } from '@jobs/domain/enums';
import { JobErrors } from '@jobs/domain/exceptions';

import { JOB_TEMPLATE_RULES } from '@job-templates/domain/constants';
import {
  TemplateOwnerEntity,
  TemplateOwnerInterface,
} from '@job-templates/domain/entities/template-owner.entity';
import {
  CreateTemplateScheduleType,
  TemplateScheduleEntity,
  TemplateScheduleInterface,
} from '@job-templates/domain/entities/template-schedule.entity';
import { JobTemplateErrors } from '@job-templates/domain/exceptions';

export interface JobTemplateInterface {
  id?: string | null;
  owner: TemplateOwnerInterface;
  name: string;
  title?: string | null;
  description?: string | null;
  requirements?: string | null;
  venueType?: VenueTypeEnum | null;
  venueName?: string | null;
  address?: AddressInterface | null;
  schedule?: TemplateScheduleInterface | null;
  positions: JobPositionInterface[];
  benefits?: JobBenefitsInterface | null;
  createdAt?: Date;
  updatedAt?: Date;
}

//* Body de la plantilla: solo `name` es obligatorio. El dueño lo pone el backend, nunca el cliente
export type CreateJobTemplateType = {
  name: string;
  title?: string | null;
  description?: string | null;
  requirements?: string | null;
  venueType?: VenueTypeEnum | null;
  venueName?: string | null;
  address?: AddressInterface | null;
  schedule?: CreateTemplateScheduleType | null;
  positions?: CreateJobPositionType[] | null;
  benefits?: CreateJobBenefitsType | null;
};

//* Edición parcial: omitido (`undefined`) = sin cambios; `null` = se borra (salvo `name`)
export type UpdateJobTemplateType = Partial<CreateJobTemplateType>;

/**
 * Plantilla de oferta: datos que un perfil reutiliza para precargar el formulario de una oferta nueva.
 * Puede estar **a medias**, pero lo que se informa es válido: los puestos, la dirección y los beneficios
 * van completos y con las mismas reglas que en una oferta. A diferencia de las ofertas, se edita.
 */
export class JobTemplateEntity {
  private readonly _id: string | null;
  private readonly _owner: TemplateOwnerEntity;
  private _name: string;
  private _title: string | null;
  private _description: string | null;
  private _requirements: string | null;
  private _venueType: VenueTypeEnum | null;
  private _venueName: string | null;
  private _address: AddressEntity | null;
  private _schedule: TemplateScheduleEntity | null;
  private _positions: JobPositionEntity[];
  private _benefits: JobBenefitsEntity | null;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  //#region Constructor
  constructor(template: JobTemplateInterface) {
    this._id = template.id ?? null;
    this._owner =
      template.owner instanceof TemplateOwnerEntity
        ? template.owner
        : new TemplateOwnerEntity(template.owner);
    this._name = template.name;
    this._title = template.title ?? null;
    this._description = template.description ?? null;
    this._requirements = template.requirements ?? null;
    this._venueType = template.venueType ?? null;
    this._venueName = template.venueName ?? null;
    this._address = template.address
      ? template.address instanceof AddressEntity
        ? template.address
        : new AddressEntity(template.address)
      : null;
    this._schedule = template.schedule
      ? template.schedule instanceof TemplateScheduleEntity
        ? template.schedule
        : new TemplateScheduleEntity(template.schedule)
      : null;
    this._positions = (template.positions ?? []).map((position) =>
      position instanceof JobPositionEntity ? position : new JobPositionEntity(position),
    );
    this._benefits = template.benefits
      ? template.benefits instanceof JobBenefitsEntity
        ? template.benefits
        : new JobBenefitsEntity(template.benefits)
      : null;
    this._createdAt = template.createdAt ?? new Date();
    this._updatedAt = template.updatedAt ?? new Date();
  }
  //#endregion

  //#region Getters
  public get id(): string | null {
    return this._id;
  }

  public get owner(): TemplateOwnerEntity {
    return this._owner;
  }

  public get name(): string {
    return this._name;
  }

  public get title(): string | null {
    return this._title;
  }

  public get description(): string | null {
    return this._description;
  }

  public get requirements(): string | null {
    return this._requirements;
  }

  public get venueType(): VenueTypeEnum | null {
    return this._venueType;
  }

  public get venueName(): string | null {
    return this._venueName;
  }

  public get address(): AddressEntity | null {
    return this._address;
  }

  public get schedule(): TemplateScheduleEntity | null {
    return this._schedule;
  }

  public get positions(): JobPositionEntity[] {
    return this._positions;
  }

  public get benefits(): JobBenefitsEntity | null {
    return this._benefits;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }
  //#endregion

  //#region Methods
  //* Solo el perfil dueño la ve, edita o borra (aunque el usuario tenga otros perfiles)
  public isOwnedBy(owner: TemplateOwnerInterface): boolean {
    return this._owner.isSameProfile(owner);
  }

  /**
   * Edición parcial. Los campos omitidos se conservan y los `null` se borran; `address`, `schedule`,
   * `positions` y `benefits` se reemplazan completos. El dueño no cambia nunca.
   *
   * @param {UpdateJobTemplateType} changes - Campos a cambiar.
   * @param {Date} now - Momento de la edición.
   * @throws {BaseException} 400 `TEMPLATE-NOTHING_TO_UPDATE` si no llega ningún campo.
   * @throws {BaseException} 400 si un campo no cumple las reglas (nombre vacío, horario, puestos o beneficios).
   */
  public update(changes: UpdateJobTemplateType, now: Date = new Date()): void {
    if (!Object.values(changes).some((value) => value !== undefined)) {
      throw JobTemplateErrors.nothingToUpdate('JOB_TEMP-DOM-ENT-JOB_TEMP-003');
    }

    const KEEP = <T>(value: T | null | undefined, current: T | null): T | null =>
      value === undefined ? current : (value ?? null);

    //! Primero se valida todo y después se asigna: un campo inválido no deja la plantilla a medio cambiar
    //* El nombre es obligatorio: se puede cambiar, pero nunca borrar
    const NAME =
      changes.name === undefined
        ? this._name
        : JobTemplateEntity.validName(changes.name, 'JOB_TEMP-DOM-ENT-JOB_TEMP-004');
    const ADDRESS =
      changes.address === undefined
        ? this._address
        : changes.address
          ? AddressEntity.create(changes.address)
          : null;
    const SCHEDULE =
      changes.schedule === undefined
        ? this._schedule
        : changes.schedule
          ? TemplateScheduleEntity.create(changes.schedule)
          : null;
    const POSITIONS =
      changes.positions === undefined
        ? this._positions
        : JobTemplateEntity.buildPositions(changes.positions, 'JOB_TEMP-DOM-ENT-JOB_TEMP-005');
    const BENEFITS =
      changes.benefits === undefined
        ? this._benefits
        : changes.benefits
          ? JobBenefitsEntity.create(changes.benefits)
          : null;

    this._name = NAME;
    this._title = KEEP(changes.title, this._title);
    this._description = KEEP(changes.description, this._description);
    this._requirements = KEEP(changes.requirements, this._requirements);
    this._venueType = KEEP(changes.venueType, this._venueType);
    this._venueName = KEEP(changes.venueName, this._venueName);
    this._address = ADDRESS;
    this._schedule = SCHEDULE;
    this._positions = POSITIONS;
    this._benefits = BENEFITS;
    this._updatedAt = now;
  }
  //#endregion

  //#region Methods static
  private static validName(name: string | null, code: string): string {
    if (typeof name !== 'string' || name.trim().length === 0) {
      throw JobTemplateErrors.invalidName(code);
    }

    return name.trim();
  }

  //* De 0 a `MAX_POSITIONS` puestos, cada uno completo y con las reglas de las ofertas
  private static buildPositions(
    positions: CreateJobPositionType[] | null | undefined,
    code: string,
  ): JobPositionEntity[] {
    const POSITIONS = positions ?? [];

    if (POSITIONS.length > JOB_OFFER_RULES.MAX_POSITIONS) {
      throw JobErrors.invalidPositions(code);
    }

    return POSITIONS.map((position) => JobPositionEntity.create(position));
  }

  //* Invariante: un perfil no puede superar el máximo de plantillas
  private static checkLimit(ownerTemplates: number, code: string): void {
    if (ownerTemplates >= JOB_TEMPLATE_RULES.MAX_TEMPLATES_PER_PROFILE) {
      throw JobTemplateErrors.limitReached(code);
    }
  }

  /**
   * Crea una plantilla para el perfil activo.
   *
   * @param {CreateJobTemplateType} payload - Datos de la plantilla (solo `name` es obligatorio).
   * @param {TemplateOwnerEntity} owner - Perfil dueño (el perfil activo del usuario).
   * @param {number} ownerTemplates - Plantillas que ya tiene ese perfil.
   * @param {Date} now - Momento de la creación.
   * @throws {BaseException} 409 `TEMPLATE-LIMIT_REACHED` si el perfil ya tiene el máximo de plantillas.
   * @throws {BaseException} 400 si un campo no cumple las reglas (nombre vacío, horario, puestos o beneficios).
   */
  public static create(
    payload: CreateJobTemplateType,
    owner: TemplateOwnerEntity,
    ownerTemplates: number,
    now: Date = new Date(),
  ): JobTemplateEntity {
    JobTemplateEntity.checkLimit(ownerTemplates, 'JOB_TEMP-DOM-ENT-JOB_TEMP-001');

    return new JobTemplateEntity({
      owner,
      name: JobTemplateEntity.validName(payload.name, 'JOB_TEMP-DOM-ENT-JOB_TEMP-002'),
      title: payload.title ?? null,
      description: payload.description ?? null,
      requirements: payload.requirements ?? null,
      venueType: payload.venueType ?? null,
      venueName: payload.venueName ?? null,
      address: payload.address ? AddressEntity.create(payload.address) : null,
      schedule: payload.schedule ? TemplateScheduleEntity.create(payload.schedule) : null,
      positions: JobTemplateEntity.buildPositions(
        payload.positions,
        'JOB_TEMP-DOM-ENT-JOB_TEMP-006',
      ),
      benefits: payload.benefits ? JobBenefitsEntity.create(payload.benefits) : null,
      createdAt: now,
      updatedAt: now,
    });
  }

  /**
   * Convierte una oferta propia en plantilla: copia su contenido, salvo las fechas y los ids de los puestos.
   * Sirve con cualquier oferta del perfil, aunque esté caducada o cancelada.
   *
   * @param {JobOfferEntity} offer - Oferta de origen.
   * @param {string} name - Nombre interno de la plantilla.
   * @param {TemplateOwnerEntity} owner - Perfil dueño (el perfil activo del usuario).
   * @param {number} ownerTemplates - Plantillas que ya tiene ese perfil.
   * @param {Date} now - Momento de la creación.
   * @throws {BaseException} 404 `JOB-NOT_FOUND` si la oferta no la publicó ese mismo perfil (no revela que existe).
   * @throws {BaseException} 409 `TEMPLATE-LIMIT_REACHED` si el perfil ya tiene el máximo de plantillas.
   * @throws {BaseException} 400 `TEMPLATE-INVALID_NAME` si el nombre está vacío.
   */
  public static fromJobOffer(
    offer: JobOfferEntity,
    name: string,
    owner: TemplateOwnerEntity,
    ownerTemplates: number,
    now: Date = new Date(),
  ): JobTemplateEntity {
    //* Solo el mismo perfil que la publicó: una empresa no copia las ofertas del perfil personal
    if (!owner.isSameProfile(offer.publisher)) {
      throw JobErrors.notFound('JOB_TEMP-DOM-ENT-JOB_TEMP-007');
    }

    JobTemplateEntity.checkLimit(ownerTemplates, 'JOB_TEMP-DOM-ENT-JOB_TEMP-008');

    return new JobTemplateEntity({
      owner,
      name: JobTemplateEntity.validName(name, 'JOB_TEMP-DOM-ENT-JOB_TEMP-009'),
      title: offer.title,
      description: offer.description,
      requirements: offer.requirements,
      venueType: offer.venueType,
      venueName: offer.venueName,
      address: offer.address,
      schedule: TemplateScheduleEntity.fromJobSchedule(offer.schedule),
      //* Sin el id del puesto: cada oferta creada desde la plantilla genera los suyos
      positions: offer.positions.map(
        (position) =>
          new JobPositionEntity({
            specialty: position.specialty,
            danceStyles: [...position.danceStyles],
            quantity: position.quantity,
            pay: position.pay,
          }),
      ),
      benefits: offer.benefits,
      createdAt: now,
      updatedAt: now,
    });
  }
  //#endregion
}
