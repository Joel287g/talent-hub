//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { Money, MoneySchema } from '@common/infrastructure/persistence/schemas';
import { DanceStyleEnum, SpecialtyEnum } from '@users/domain/enums';

/**
 * Puesto de la plantilla. Va **completo**, igual que en una oferta, para que el formulario precargado
 * no traiga un puesto a medias. Sin `_id`: cada oferta creada genera los suyos.
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class TemplatePosition {
  @Prop({ required: true, type: String, enum: SpecialtyEnum })
  specialty: SpecialtyEnum;

  //* Lista vacía = cualquier estilo
  @Prop({ required: true, type: [String], enum: DanceStyleEnum, default: [] })
  danceStyles: DanceStyleEnum[];

  @Prop({
    required: true,
    type: Number,
    min: 1,
    validate: { validator: Number.isInteger, message: 'quantity must be an integer' },
  })
  quantity: number;

  //* Pago fijo por persona por todo el trabajo (> 0)
  @Prop({ required: true, type: MoneySchema })
  pay: Money;
}

export const TemplatePositionSchema = SchemaFactory.createForClass(TemplatePosition);
