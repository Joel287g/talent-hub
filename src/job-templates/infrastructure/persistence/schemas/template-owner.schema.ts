//? Imports de codigo
import { Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { ProfileTypeEnum } from '@users/domain/enums';

/**
 * Perfil dueño de la plantilla: el usuario y su perfil activo al crearla (personal o una empresa).
 * Solo ese perfil la ve, aunque el usuario tenga otros perfiles. Se toma del usuario autenticado, nunca del body.
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class TemplateOwner {
  //* Referencia a `users._id`
  @Prop({ required: true, type: Types.ObjectId })
  userId: Types.ObjectId;

  @Prop({ required: true, type: String, enum: ProfileTypeEnum })
  profileType: ProfileTypeEnum;

  //* Referencia a `users.businessProfiles._id`; solo con `profileType: BUSINESS`
  @Prop({ required: false, type: Types.ObjectId, default: null })
  businessProfileId?: Types.ObjectId | null;
}

export const TemplateOwnerSchema = SchemaFactory.createForClass(TemplateOwner);
