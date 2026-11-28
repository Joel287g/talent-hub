//? Imports de usuario
import {
  CreateJobSessionType,
  JobSessionEntity,
  JobSessionInterface,
} from '@jobs/domain/entities/job-session.entity';
import { JOB_OFFER_RULES } from '@jobs/domain/constants';
import { JobErrors } from '@jobs/domain/exceptions';
import {
  addDays,
  addMonths,
  fromCalendarDate,
  isCalendarDate,
  isLocalTime,
  isTimeZone,
  toCalendarDate,
} from '@jobs/domain/helpers';

export interface JobScheduleInterface {
  timezone: string;
  sameHoursEveryDay: boolean;
  startDate: Date;
  endDate: Date;
  sessions: JobSessionInterface[];
}

//* Mismo horario todos los días: rango de días + horas. El backend genera una sesión por día
export interface CreateSameHoursScheduleType {
  timezone: string;
  sameHoursEveryDay: true;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
}

//* Horario libre: días sueltos (no tienen que ser consecutivos), cada uno con su horario
export interface CreateCustomScheduleType {
  timezone: string;
  sameHoursEveryDay: false;
  sessions: CreateJobSessionType[];
}

export type CreateJobScheduleType = CreateSameHoursScheduleType | CreateCustomScheduleType;

/**
 * Días y horarios de una oferta. Se guarda siempre como la lista de sesiones expandida y ordenada;
 * `startDate` / `endDate` se derivan de ella para buscar y ordenar.
 */
export class JobScheduleEntity {
  private readonly _timezone: string;
  private readonly _sameHoursEveryDay: boolean;
  private readonly _startDate: Date;
  private readonly _endDate: Date;
  private readonly _sessions: JobSessionEntity[];

  //#region Constructor
  constructor(schedule: JobScheduleInterface) {
    this._timezone = schedule.timezone;
    this._sameHoursEveryDay = schedule.sameHoursEveryDay;
    this._startDate = schedule.startDate;
    this._endDate = schedule.endDate;
    this._sessions = schedule.sessions.map((session) =>
      session instanceof JobSessionEntity ? session : new JobSessionEntity(session),
    );
  }
  //#endregion

  //#region Getters
  public get timezone(): string {
    return this._timezone;
  }

  public get sameHoursEveryDay(): boolean {
    return this._sameHoursEveryDay;
  }

  public get startDate(): Date {
    return this._startDate;
  }

  public get endDate(): Date {
    return this._endDate;
  }

  public get sessions(): JobSessionEntity[] {
    return this._sessions;
  }

  //* Días trabajados (ej. para calcular las dietas `PER_DAY`)
  public get days(): number {
    return this._sessions.length;
  }

  //* Inicio del trabajo: la oferta deja de ser pública y ya no se puede renovar
  public get startsAt(): Date {
    return this._sessions[0].startsAt(this._timezone);
  }
  //#endregion

  //#region Methods
  public hasStarted(now: Date = new Date()): boolean {
    return this.startsAt.getTime() <= now.getTime();
  }
  //#endregion

  //#region Methods static
  //? Type guard: sin `strictNullChecks`, TypeScript no estrecha la unión por el literal booleano
  private static isSameHours(
    schedule: CreateJobScheduleType,
  ): schedule is CreateSameHoursScheduleType {
    return schedule.sameHoursEveryDay === true;
  }

  //* El último día debe caer antes de que se cumplan los meses máximos desde el primero
  private static exceedsMaxDuration(start: Date, end: Date): boolean {
    return end.getTime() >= addMonths(start, JOB_OFFER_RULES.MAX_SCHEDULE_MONTHS).getTime();
  }

  //? Una sesión por cada día del rango [startDate, endDate], todas con el mismo horario
  private static expandRange(schedule: CreateSameHoursScheduleType): CreateJobSessionType[] {
    if (!isCalendarDate(schedule.startDate) || !isCalendarDate(schedule.endDate)) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-001');
    }

    const START = fromCalendarDate(schedule.startDate);
    const END = fromCalendarDate(schedule.endDate);

    if (END.getTime() < START.getTime()) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-002');
    }

    //! Antes de expandir: un rango sin límite generaría sesiones sin fin
    if (JobScheduleEntity.exceedsMaxDuration(START, END)) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-009');
    }

    const SESSIONS: CreateJobSessionType[] = [];
    for (let day = START; day.getTime() <= END.getTime(); day = addDays(day, 1)) {
      SESSIONS.push({
        date: toCalendarDate(day),
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      });
    }

    return SESSIONS;
  }

  /**
   * Crea el horario validando todas sus reglas.
   *
   * @param {CreateJobScheduleType} schedule - Rango + horas (`sameHoursEveryDay: true`) o sesiones sueltas.
   * @param {Date} now - Instante de referencia para rechazar trabajos que ya han empezado.
   * @throws {BaseException} 400 `JOB-INVALID_SCHEDULE` si alguna regla no se cumple.
   */
  public static create(schedule: CreateJobScheduleType, now: Date = new Date()): JobScheduleEntity {
    if (!isTimeZone(schedule.timezone)) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-003');
    }

    const INPUT = JobScheduleEntity.isSameHours(schedule)
      ? JobScheduleEntity.expandRange(schedule)
      : schedule.sessions;

    if (INPUT.length === 0) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-004');
    }

    //! Antes de recorrerlas: en 3 meses no caben más días distintos que estos
    if (INPUT.length > JOB_OFFER_RULES.MAX_SESSIONS) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-010');
    }

    //* Formato de cada sesión: día válido, horas `HH:mm` y distintas (una sesión de 0 h o de 24 h no tiene sentido)
    const INVALID_SESSION = INPUT.some(
      (session) =>
        !isCalendarDate(session.date) ||
        !isLocalTime(session.startTime) ||
        !isLocalTime(session.endTime) ||
        session.startTime === session.endTime,
    );

    if (INVALID_SESSION) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-005');
    }

    //* Un único horario por día
    if (new Set(INPUT.map((session) => session.date)).size !== INPUT.length) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-006');
    }

    const SESSIONS = INPUT.map(
      (session) =>
        new JobSessionEntity({
          date: fromCalendarDate(session.date),
          startTime: session.startTime,
          endTime: session.endTime,
        }),
    ).sort((a, b) => a.date.getTime() - b.date.getTime());

    //* Días sueltos: la misma duración máxima entre el primero y el último
    if (
      JobScheduleEntity.exceedsMaxDuration(SESSIONS[0].date, SESSIONS[SESSIONS.length - 1].date)
    ) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-011');
    }

    //* Una sesión que cruza la medianoche no puede solaparse con la del día siguiente
    const OVERLAPS = SESSIONS.some(
      (session, index) =>
        index > 0 &&
        session.startsAt(schedule.timezone).getTime() <
          SESSIONS[index - 1].endsAt(schedule.timezone).getTime(),
    );

    if (OVERLAPS) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-007');
    }

    //* No se publican trabajos que ya han empezado (las sesiones están ordenadas: basta con la primera)
    if (SESSIONS[0].startsAt(schedule.timezone).getTime() <= now.getTime()) {
      throw JobErrors.invalidSchedule('JOBS-DOM-ENT-JOB_SCHE-008');
    }

    return new JobScheduleEntity({
      timezone: schedule.timezone,
      sameHoursEveryDay: schedule.sameHoursEveryDay,
      startDate: SESSIONS[0].date,
      endDate: SESSIONS[SESSIONS.length - 1].date,
      sessions: SESSIONS,
    });
  }
  //#endregion
}
