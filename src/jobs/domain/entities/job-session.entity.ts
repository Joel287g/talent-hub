//? Imports de usuario
import { addDays, toCalendarDate, zonedTimeToUtc } from '@jobs/domain/helpers';

export interface JobSessionInterface {
  //* Día de calendario, a las 00:00 UTC
  date: Date;
  startTime: string;
  endTime: string;
}

//* El cliente envía el día como `YYYY-MM-DD`
export type CreateJobSessionType = Omit<JobSessionInterface, 'date'> & { date: string };

/**
 * Un día de trabajo con su horario local. Si `endTime` es menor que `startTime`, termina al día siguiente.
 */
export class JobSessionEntity {
  private readonly _date: Date;
  private readonly _startTime: string;
  private readonly _endTime: string;

  //#region Constructor
  constructor(session: JobSessionInterface) {
    this._date = session.date;
    this._startTime = session.startTime;
    this._endTime = session.endTime;
  }
  //#endregion

  //#region Getters
  public get date(): Date {
    return this._date;
  }

  //? `YYYY-MM-DD`
  public get day(): string {
    return toCalendarDate(this._date);
  }

  public get startTime(): string {
    return this._startTime;
  }

  public get endTime(): string {
    return this._endTime;
  }

  //? `HH:mm` se compara bien como texto
  public get crossesMidnight(): boolean {
    return this._endTime < this._startTime;
  }
  //#endregion

  //#region Methods
  public startsAt(timeZone: string): Date {
    return zonedTimeToUtc(this._date, this._startTime, timeZone);
  }

  public endsAt(timeZone: string): Date {
    const END_DAY = this.crossesMidnight ? addDays(this._date, 1) : this._date;
    return zonedTimeToUtc(END_DAY, this._endTime, timeZone);
  }
  //#endregion
}
