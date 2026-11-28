//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { TIME_HH_MM } from '@common/application/constants';

const TIME_MESSAGE = 'must be a 24 h time (HH:mm)';

/**
 * Un día de trabajo con su horario. Si `endTime` es menor que `startTime`, termina al día siguiente
 * (ej. 23:00 - 03:00).
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class JobSession {
  //* Día natural del trabajo, guardado a las 00:00 UTC (la hora real la dan `startTime` y `timezone`)
  @Prop({ required: true, type: Date })
  date: Date;

  @Prop({ required: true, type: String, match: [TIME_HH_MM, `startTime ${TIME_MESSAGE}`] })
  startTime: string;

  @Prop({ required: true, type: String, match: [TIME_HH_MM, `endTime ${TIME_MESSAGE}`] })
  endTime: string;
}

export const JobSessionSchema = SchemaFactory.createForClass(JobSession);
