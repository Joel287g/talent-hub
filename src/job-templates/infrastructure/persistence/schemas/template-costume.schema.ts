//? Imports de codigo
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { TEXT_MAX_LENGTH } from '@common/application/constants';

/**
 * Vestuario: si lo aporta quien publica o, si no, qué debe conseguir cada persona (opcional).
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class TemplateCostume {
  @Prop({ required: true, type: Boolean })
  provided: boolean;

  //* Solo con `provided: false` (la coherencia la garantiza la entidad)
  @Prop({
    required: false,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.DRESS_CODE,
    default: null,
  })
  dressCode?: string | null;
}

export const TemplateCostumeSchema = SchemaFactory.createForClass(TemplateCostume);
