//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { CurrencyEnum } from '@common/domain/enums';

/**
 * Importe monetario. Se guarda en **céntimos enteros** (80 € = 8000) para evitar los errores de
 * redondeo de los decimales en JavaScript.
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class Money {
  @Prop({
    required: true,
    type: Number,
    min: 1,
    validate: { validator: Number.isInteger, message: 'amount must be an integer (cents)' },
  })
  amount: number;

  @Prop({ required: true, type: String, enum: CurrencyEnum, default: CurrencyEnum.EUR })
  currency: CurrencyEnum;
}

export const MoneySchema = SchemaFactory.createForClass(Money);
