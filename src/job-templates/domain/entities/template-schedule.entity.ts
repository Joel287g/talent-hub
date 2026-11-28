//? Imports de usuario
import { JobScheduleEntity } from '@jobs/domain/entities';
import { isLocalTime, isTimeZone } from '@jobs/domain/helpers';

import { JobTemplateErrors } from '@job-templates/domain/exceptions';

export interface TemplateScheduleInterface {
  //* IANA (ej. `Europe/Madrid`)
  timezone: string;
  //* `HH:mm`, los dos o ninguno. Si `endTime` es menor, termina al día siguiente
  startTime?: string | null;
  endTime?: string | null;
}

export type CreateTemplateScheduleType = TemplateScheduleInterface;

/**
 * Horario habitual de una plantilla. **Sin fechas:** se eligen al publicar cada oferta, para que la
 * plantilla sirva todas las semanas.
 */
export class TemplateScheduleEntity {
  private readonly _timezone: string;
  private readonly _startTime: string | null;
  private readonly _endTime: string | null;

  //#region Constructor
  constructor(schedule: TemplateScheduleInterface) {
    this._timezone = schedule.timezone;
    this._startTime = schedule.startTime ?? null;
    this._endTime = schedule.endTime ?? null;
  }
  //#endregion

  //#region Getters
  public get timezone(): string {
    return this._timezone;
  }

  public get startTime(): string | null {
    return this._startTime;
  }

  public get endTime(): string | null {
    return this._endTime;
  }

  public get hasHours(): boolean {
    return this._startTime !== null;
  }
  //#endregion

  //#region Methods static
  /**
   * @throws {BaseException} 400 `TEMPLATE-INVALID_SCHEDULE` si la zona horaria no es IANA, solo llega
   * una de las dos horas, una hora no es `HH:mm` o las dos son iguales.
   */
  public static create(schedule: CreateTemplateScheduleType): TemplateScheduleEntity {
    if (!isTimeZone(schedule.timezone)) {
      throw JobTemplateErrors.invalidSchedule('JOB_TEMP-DOM-ENT-TEMP_SCHE-001');
    }

    const START_TIME = schedule.startTime ?? null;
    const END_TIME = schedule.endTime ?? null;

    //* Las horas van juntas: una sola no permite precargar el horario
    if ((START_TIME === null) !== (END_TIME === null)) {
      throw JobTemplateErrors.invalidSchedule('JOB_TEMP-DOM-ENT-TEMP_SCHE-002');
    }

    if (
      START_TIME !== null &&
      (!isLocalTime(START_TIME) || !isLocalTime(END_TIME) || START_TIME === END_TIME)
    ) {
      throw JobTemplateErrors.invalidSchedule('JOB_TEMP-DOM-ENT-TEMP_SCHE-003');
    }

    return new TemplateScheduleEntity({
      timezone: schedule.timezone,
      startTime: START_TIME,
      endTime: END_TIME,
    });
  }

  /**
   * Horario de una oferta convertido en plantilla: la zona horaria y, solo si todos los días tenían el
   * mismo horario, sus horas. Las fechas nunca se copian.
   */
  public static fromJobSchedule(schedule: JobScheduleEntity): TemplateScheduleEntity {
    const [FIRST_SESSION] = schedule.sessions;
    const SAME_HOURS = schedule.sameHoursEveryDay && FIRST_SESSION !== undefined;

    return new TemplateScheduleEntity({
      timezone: schedule.timezone,
      startTime: SAME_HOURS ? FIRST_SESSION.startTime : null,
      endTime: SAME_HOURS ? FIRST_SESSION.endTime : null,
    });
  }
  //#endregion
}
