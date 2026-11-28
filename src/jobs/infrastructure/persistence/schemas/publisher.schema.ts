//? Imports de codigo
import { Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { ProfileTypeEnum } from '@users/domain/enums';

/**
 * Quién publica la oferta: el usuario y el perfil activo con el que la publicó.
 * Se toma del usuario autenticado, nunca del body.
 */
@Schema({ _id: false, versionKey: false, timestamps: false })
export class Publisher {
  //* Referencia a `users._id`
  @Prop({ required: true, type: Types.ObjectId })
  userId: Types.ObjectId;

  @Prop({ required: true, type: String, enum: ProfileTypeEnum })
  profileType: ProfileTypeEnum;

  //* Referencia a `users.businessProfiles._id`; solo con `profileType: BUSINESS`
  @Prop({ required: false, type: Types.ObjectId, default: null })
  businessProfileId?: Types.ObjectId | null;
}

export const PublisherSchema = SchemaFactory.createForClass(Publisher);
