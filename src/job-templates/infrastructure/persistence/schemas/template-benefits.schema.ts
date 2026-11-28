//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { Money, MoneySchema } from '@common/infrastructure/persistence/schemas';
import { MealsEnum } from '@jobs/domain/enums';

import {
  TemplateCostume,
  TemplateCostumeSchema,
} from '@job-templates/infrastructure/persistence/schemas/template-costume.schema';
import {
  TemplateMealsAllowance,
  TemplateMealsAllowanceSchema,
} from '@job-templates/infrastructure/persistence/schemas/template-meals-allowance.schema';

/**
 * Beneficios de la plantilla. Van **completos** (o no se guardan), igual que en una oferta.
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class TemplateBenefits {
  //* Máximo que se paga de gasolina a cada persona que conduce hasta el trabajo
  @Prop({ required: false, type: MoneySchema, default: null })
  maxFuelAllowance?: Money | null;

  @Prop({ required: true, type: Boolean })
  accommodation: boolean;

  @Prop({ required: true, type: String, enum: MealsEnum })
  meals: MealsEnum;

  //* Solo con `meals: ALLOWANCE` (la coherencia la garantiza la entidad)
  @Prop({ required: false, type: TemplateMealsAllowanceSchema, default: null })
  mealsAllowance?: TemplateMealsAllowance | null;

  @Prop({ required: true, type: TemplateCostumeSchema })
  costume: TemplateCostume;
}

export const TemplateBenefitsSchema = SchemaFactory.createForClass(TemplateBenefits);
