//? Imports de codigo
import { Document } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

//? Imports de usuario
import { TEXT_MAX_LENGTH } from '@common/application/constants';
import { Collections } from '@common/domain/enums';
import { Address, AddressSchema } from '@common/infrastructure/persistence/schemas';

import { JOB_OFFER_RULES } from '@jobs/domain/constants';
import { VenueTypeEnum } from '@jobs/domain/enums';

import { JOB_TEMPLATE_RULES } from '@job-templates/domain/constants';
import {
  TemplateBenefits,
  TemplateBenefitsSchema,
} from '@job-templates/infrastructure/persistence/schemas/template-benefits.schema';
import {
  TemplateOwner,
  TemplateOwnerSchema,
} from '@job-templates/infrastructure/persistence/schemas/template-owner.schema';
import {
  TemplatePosition,
  TemplatePositionSchema,
} from '@job-templates/infrastructure/persistence/schemas/template-position.schema';
import {
  TemplateSchedule,
  TemplateScheduleSchema,
} from '@job-templates/infrastructure/persistence/schemas/template-schedule.schema';

//* Compara los nombres sin distinguir mayúsculas ni tildes («Gogós sábado» = «gogos SABADO»)
export const TEMPLATE_NAME_COLLATION = { locale: 'es', strength: 1 } as const;

/**
 * Plantilla de oferta: datos que se reutilizan para precargar el formulario de una oferta nueva.
 * Se puede guardar **a medias** (solo `name` es obligatorio) y, a diferencia de las ofertas, se edita y
 * se borra de verdad: no es pública ni tiene postulaciones.
 */
@Schema({
  collection: Collections.JOB_TEMPLATES,
  timestamps: true,
  versionKey: false,
  toJSON: { virtuals: false, getters: false },
})
export class JobTemplates extends Document {
  //? Perfil dueño (personal o una empresa): ningún otro perfil la ve, aunque sea del mismo usuario
  @Prop({ required: true, type: TemplateOwnerSchema, immutable: true })
  owner: TemplateOwner;

  //! Hueco que ocupa en su perfil (0..19). El índice único { owner, slot } impide la plantilla 21 aunque
  //! lleguen altas simultáneas. Solo existe en la persistencia: lo asigna el repositorio, no la entidad
  @Prop({
    required: true,
    type: Number,
    min: 0,
    max: JOB_TEMPLATE_RULES.MAX_TEMPLATES_PER_PROFILE - 1,
    immutable: true,
    validate: { validator: Number.isInteger, message: 'slot must be an integer' },
  })
  slot: number;

  //* Nombre interno para reconocerla en el listado (ej. «Gogós sábado noche»). Único por perfil
  @Prop({ required: true, type: String, trim: true, maxlength: TEXT_MAX_LENGTH.TITLE })
  name: string;

  //? Datos de la oferta (todos opcionales: una plantilla puede estar a medias)
  @Prop({
    required: false,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.TITLE,
    default: null,
  })
  title?: string | null;

  @Prop({
    required: false,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.LONG_TEXT,
    default: null,
  })
  description?: string | null;

  @Prop({
    required: false,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.LONG_TEXT,
    default: null,
  })
  requirements?: string | null;

  @Prop({ required: false, type: String, enum: VenueTypeEnum, default: null })
  venueType?: VenueTypeEnum | null;

  @Prop({
    required: false,
    type: String,
    trim: true,
    maxlength: TEXT_MAX_LENGTH.NAME,
    default: null,
  })
  venueName?: string | null;

  @Prop({ required: false, type: AddressSchema, default: null })
  address?: Address | null;

  //* Sin fechas: solo zona horaria y horario habitual
  @Prop({ required: false, type: TemplateScheduleSchema, default: null })
  schedule?: TemplateSchedule | null;

  //* De 0 a 10 puestos (cada uno completo)
  @Prop({
    required: true,
    type: [TemplatePositionSchema],
    default: [],
    validate: {
      validator: (positions: TemplatePosition[]) =>
        positions.length <= JOB_OFFER_RULES.MAX_POSITIONS,
      message: `positions must contain at most ${JOB_OFFER_RULES.MAX_POSITIONS} positions`,
    },
  })
  positions: TemplatePosition[];

  @Prop({ required: false, type: TemplateBenefitsSchema, default: null })
  benefits?: TemplateBenefits | null;

  createdAt: Date;
  updatedAt: Date;
}

export const JobTemplatesSchema = SchemaFactory.createForClass(JobTemplates);

//? Listado de las plantillas de un perfil, de la más reciente a la más antigua
JobTemplatesSchema.index({
  'owner.userId': 1,
  'owner.profileType': 1,
  'owner.businessProfileId': 1,
  updatedAt: -1,
});

//! Última defensa: el caso de uso consulta antes el nombre con la misma collation y responde 409
JobTemplatesSchema.index(
  {
    'owner.userId': 1,
    'owner.profileType': 1,
    'owner.businessProfileId': 1,
    name: 1,
  },
  { unique: true, collation: TEMPLATE_NAME_COLLATION },
);

//! Límite estricto de plantillas por perfil: solo existen `MAX_TEMPLATES_PER_PROFILE` huecos (0..19)
JobTemplatesSchema.index(
  {
    'owner.userId': 1,
    'owner.profileType': 1,
    'owner.businessProfileId': 1,
    slot: 1,
  },
  { unique: true },
);

//* Campo propio del índice de huecos: distingue su E11000 (`keyPattern`) del de un nombre repetido
export const TEMPLATE_SLOT_KEY = 'slot';
