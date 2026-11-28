//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { Money, MoneySchema } from '@common/infrastructure/persistence/schemas';
import { MealsAllowanceUnitEnum } from '@jobs/domain/enums';

/**
 * Dietas en dinero (`meals: ALLOWANCE`): importe por persona, por día trabajado o por todo el trabajo.
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class TemplateMealsAllowance {
  @Prop({ required: true, type: MoneySchema })
  amount: Money;

  @Prop({ required: true, type: String, enum: MealsAllowanceUnitEnum })
  unit: MealsAllowanceUnitEnum;
}

export const TemplateMealsAllowanceSchema = SchemaFactory.createForClass(TemplateMealsAllowance);
