//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { Money, MoneySchema } from '@common/infrastructure/persistence/schemas';
import { MealsEnum } from '@jobs/domain/enums';

import { Costume, CostumeSchema } from '@jobs/infrastructure/persistence/schemas/costume.schema';
import {
  MealsAllowance,
  MealsAllowanceSchema,
} from '@jobs/infrastructure/persistence/schemas/meals-allowance.schema';

/**
 * Beneficios de la oferta: gasolina, alojamiento, dietas y vestuario.
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class JobBenefits {
  //* Máximo que se paga de gasolina a cada persona que conduce hasta el trabajo
  @Prop({ required: false, type: MoneySchema, default: null })
  maxFuelAllowance?: Money | null;

  @Prop({ required: true, type: Boolean })
  accommodation: boolean;

  @Prop({ required: true, type: String, enum: MealsEnum })
  meals: MealsEnum;

  //* Solo con `meals: ALLOWANCE` (la coherencia la garantiza la entidad)
  @Prop({ required: false, type: MealsAllowanceSchema, default: null })
  mealsAllowance?: MealsAllowance | null;

  @Prop({ required: true, type: CostumeSchema })
  costume: Costume;
}

export const JobBenefitsSchema = SchemaFactory.createForClass(JobBenefits);
