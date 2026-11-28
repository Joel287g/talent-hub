//? Imports de codigo
import { Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { Money, MoneySchema } from '@common/infrastructure/persistence/schemas';
import { DanceStyleEnum, SpecialtyEnum } from '@users/domain/enums';

/**
 * Perfil que se busca: especialidad, estilos, cuántas personas y cuánto cobra cada una por todo el trabajo.
 */
@Schema({ _id: true, versionKey: false, timestamps: false })
export class JobPosition {
  //* Id propio: las postulaciones indicarán a qué puesto se postula cada artista
  @Prop({ required: true, type: Types.ObjectId, default: () => new Types.ObjectId() })
  _id: Types.ObjectId;

  @Prop({ required: true, type: String, enum: SpecialtyEnum })
  specialty: SpecialtyEnum;

  //* Lista vacía = cualquier estilo
  @Prop({ required: true, type: [String], enum: DanceStyleEnum, default: [] })
  danceStyles: DanceStyleEnum[];

  //* Sin máximo de personas por puesto
  @Prop({
    required: true,
    type: Number,
    min: 1,
    validate: { validator: Number.isInteger, message: 'quantity must be an integer' },
  })
  quantity: number;

  //* Pago fijo por persona por todo el trabajo (> 0: no hay ofertas gratuitas)
  @Prop({ required: true, type: MoneySchema })
  pay: Money;
}

export const JobPositionSchema = SchemaFactory.createForClass(JobPosition);
