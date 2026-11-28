//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { TIME_HH_MM } from '@common/application/constants';

const TIME_MESSAGE = 'must be a 24 h time (HH:mm)';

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
 * Horario habitual de la plantilla. **Sin fechas:** se eligen al publicar cada oferta, para que la
 * plantilla sirva todas las semanas. `startTime` y `endTime` van juntos (la coherencia la garantiza la entidad).
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class TemplateSchedule {
  @Prop({
    required: true,
    type: String,
    trim: true,
    validate: { validator: isTimezone, message: 'timezone must be a valid IANA time zone' },
  })
  timezone: string;

  @Prop({
    required: false,
    type: String,
    default: null,
    match: [TIME_HH_MM, `startTime ${TIME_MESSAGE}`],
  })
  startTime?: string | null;

  //* Si es menor que `startTime`, termina al día siguiente (ej. 23:30 - 05:00)
  @Prop({
    required: false,
    type: String,
    default: null,
    match: [TIME_HH_MM, `endTime ${TIME_MESSAGE}`],
  })
  endTime?: string | null;
}

export const TemplateScheduleSchema = SchemaFactory.createForClass(TemplateSchedule);
