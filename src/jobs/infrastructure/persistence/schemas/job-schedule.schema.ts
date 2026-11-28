//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { JOB_OFFER_RULES } from '@jobs/domain/constants';
import {
  JobSession,
  JobSessionSchema,
} from '@jobs/infrastructure/persistence/schemas/job-session.schema';

//? Zona horaria IANA válida para el runtime (ej. `Europe/Madrid`)
const isTimezone = (timezone: string): boolean => {
  try {
    new Intl.DateTimeFormat('es', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};

/**
 * Días y horarios del trabajo. Se guarda siempre como `sessions` (un día por sesión), aunque el cliente
 * lo envíe como rango con el mismo horario (`sameHoursEveryDay`).
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class JobSchedule {
  @Prop({
    required: true,
    type: String,
    trim: true,
    validate: { validator: isTimezone, message: 'timezone must be a valid IANA time zone' },
  })
  timezone: string;

  //* Solo informa al cliente de qué formulario mostrar: las sesiones ya están expandidas
  @Prop({ required: true, type: Boolean })
  sameHoursEveryDay: boolean;

  //* Derivados de `sessions` (primer y último día) para buscar y ordenar por fecha
  @Prop({ required: true, type: Date })
  startDate: Date;

  @Prop({ required: true, type: Date })
  endDate: Date;

  @Prop({
    required: true,
    type: [JobSessionSchema],
    validate: {
      validator: (sessions: JobSession[]) =>
        sessions.length >= 1 && sessions.length <= JOB_OFFER_RULES.MAX_SESSIONS,
      message: `sessions must contain between 1 and ${JOB_OFFER_RULES.MAX_SESSIONS} sessions`,
    },
  })
  sessions: JobSession[];
}

export const JobScheduleSchema = SchemaFactory.createForClass(JobSchedule);
