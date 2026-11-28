//? Imports de codigo
import { Document } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { TEXT_MAX_LENGTH } from '@common/application/constants';
import { Collections } from '@common/domain/enums';
import { Address, AddressSchema } from '@common/infrastructure/persistence/schemas';

import { JOB_OFFER_RULES } from '@jobs/domain/constants';
import { JobOfferStatusEnum, VenueTypeEnum } from '@jobs/domain/enums';
import {
  JobBenefits,
  JobBenefitsSchema,
} from '@jobs/infrastructure/persistence/schemas/job-benefits.schema';
import {
  JobPosition,
  JobPositionSchema,
} from '@jobs/infrastructure/persistence/schemas/job-position.schema';
import {
  JobSchedule,
  JobScheduleSchema,
} from '@jobs/infrastructure/persistence/schemas/job-schedule.schema';
import {
  Publisher,
  PublisherSchema,
} from '@jobs/infrastructure/persistence/schemas/publisher.schema';

//! Una oferta es inmutable una vez creada (protege a los artistas que se postulan): solo cambian estos campos
export const JOB_OFFER_MUTABLE_FIELDS = [
  'status',
  'expiresAt',
  'renewedAt',
  'cancelledAt',
  'updatedAt',
];

@Schema({
  collection: Collections.JOB_OFFERS,
  timestamps: true,
  versionKey: false,
  toJSON: { virtuals: false, getters: false },
})
export class JobOffers extends Document {
  //? Quién publica
  @Prop({ required: true, type: PublisherSchema, immutable: true })
  publisher: Publisher;

  //? Datos de la oferta
  @Prop({
    required: true,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.TITLE,
    immutable: true,
  })
  title: string;

  @Prop({
    required: true,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.LONG_TEXT,
    immutable: true,
  })
  description: string;

  @Prop({
    required: false,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.LONG_TEXT,
    default: null,
    immutable: true,
  })
  requirements?: string | null;

  //? Lugar del trabajo (independiente de la dirección de quien publica)
  @Prop({ required: true, type: String, enum: VenueTypeEnum, immutable: true })
  venueType: VenueTypeEnum;

  @Prop({
    required: false,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.NAME,
    default: null,
    immutable: true,
  })
  venueName?: string | null;

  @Prop({ required: true, type: AddressSchema, immutable: true })
  address: Address;

  //? Fechas, puestos y beneficios
  @Prop({ required: true, type: JobScheduleSchema, immutable: true })
  schedule: JobSchedule;

  @Prop({
    required: true,
    type: [JobPositionSchema],
    immutable: true,
    validate: {
      validator: (positions: JobPosition[]) =>
        positions.length >= 1 && positions.length <= JOB_OFFER_RULES.MAX_POSITIONS,
      message: `positions must contain between 1 and ${JOB_OFFER_RULES.MAX_POSITIONS} positions`,
    },
  })
  positions: JobPosition[];

  @Prop({ required: true, type: JobBenefitsSchema, immutable: true })
  benefits: JobBenefits;

  //? Publicación (campos de control: los únicos que cambian tras crearla)
  @Prop({
    required: true,
    type: String,
    enum: JobOfferStatusEnum,
    default: JobOfferStatusEnum.PUBLISHED,
  })
  status: JobOfferStatusEnum;

  @Prop({ required: true, type: Date, immutable: true })
  publishedAt: Date;

  //* Deja de salir en el listado público (publicación o renovación + 14 días, o el primer día de trabajo)
  @Prop({ required: true, type: Date })
  expiresAt: Date;

  @Prop({ required: false, type: Date, default: null })
  renewedAt?: Date | null;

  //* Borrado lógico: la oferta se conserva para quienes ya se postularon
  @Prop({ required: false, type: Date, default: null })
  cancelledAt?: Date | null;

  //? Campos de auditoría
  @Prop({ required: true, type: Date })
  createdAt: Date;

  @Prop({ required: true, type: Date })
  updatedAt: Date;
}

export const JobOffersSchema = SchemaFactory.createForClass(JobOffers);

//* Listado público: ofertas PUBLISHED que aún no han caducado
JobOffersSchema.index({ status: 1, expiresAt: 1 });
//* Ofertas de un usuario, las más recientes primero
JobOffersSchema.index({ 'publisher.userId': 1, createdAt: -1 });

//! Defensa en profundidad (la entidad no tiene métodos de edición): `immutable` no cubre los paths anidados
//! (ej. `positions.0.pay.amount`) ni los updates, así que estos hooks rechazan cualquier cambio de contenido
JobOffersSchema.pre('save', function () {
  if (this.isNew) return;

  const FORBIDDEN = this.modifiedPaths().filter(
    (field) => !JOB_OFFER_MUTABLE_FIELDS.includes(field.split('.')[0]),
  );

  if (FORBIDDEN.length > 0) {
    throw new Error(`Job offers are immutable: cannot update ${FORBIDDEN.join(', ')}`);
  }
});

JobOffersSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], function () {
  const UPDATE = (this.getUpdate() ?? {}) as Record<string, unknown>;
  const PATHS = Object.entries(UPDATE).flatMap(([key, value]) => {
    //? `$setOnInsert` lo usa `timestamps` para `createdAt`, solo aplica al insertar
    if (key === '$setOnInsert') return [];
    return key.startsWith('$') ? Object.keys((value ?? {}) as object) : [key];
  });
  const FORBIDDEN = PATHS.filter((field) => !JOB_OFFER_MUTABLE_FIELDS.includes(field));

  if (FORBIDDEN.length > 0) {
    throw new Error(`Job offers are immutable: cannot update ${FORBIDDEN.join(', ')}`);
  }
});

//! Borrado lógico: eliminar una oferta es pasarla a CANCELLED, nunca borrar el documento
JobOffersSchema.pre(
  ['replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany', 'findOneAndDelete'],
  function () {
    throw new Error('Job offers cannot be replaced or deleted: cancel them instead (soft delete)');
  },
);
