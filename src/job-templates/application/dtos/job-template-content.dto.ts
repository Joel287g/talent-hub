//? Imports de codigo
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { TEXT_MAX_LENGTH } from '@common/application/constants';
import { IsSafeText, Trim } from '@common/application/decorators';
import { CreateAddressDto } from '@common/application/dtos';

import { CreateJobBenefitsDto, CreateJobPositionDto } from '@jobs/application/dtos';
import { JOB_OFFER_RULES } from '@jobs/domain/constants';
import { VenueTypeEnum } from '@jobs/domain/enums';

import { CreateTemplateScheduleDto } from '@job-templates/application/dtos/create-template-schedule.dto';

/**
 * Contenido de una plantilla, compartido por el alta y la edición. **Todo es opcional** (una plantilla puede
 * estar a medias), pero lo que llega se valida igual que en una oferta: los puestos, la dirección y los
 * beneficios van completos (reutiliza los DTOs de `jobs`). `null` o un texto vacío equivalen a no informarlo.
 */
export abstract class JobTemplateContentDto {
  @ApiProperty({ required: false, nullable: true, description: 'Título de la oferta' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.TITLE)
  @IsSafeText()
  @Trim({ emptyToNull: true })
  title?: string | null;

  @ApiProperty({ required: false, nullable: true, description: 'Descripción del trabajo' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.LONG_TEXT)
  @IsSafeText({ multiline: true })
  @Trim({ emptyToNull: true })
  description?: string | null;

  @ApiProperty({ required: false, nullable: true, description: 'Requisitos' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.LONG_TEXT)
  @IsSafeText({ multiline: true })
  @Trim({ emptyToNull: true })
  requirements?: string | null;

  @ApiProperty({ required: false, nullable: true, enum: VenueTypeEnum })
  @IsOptional()
  @IsEnum(VenueTypeEnum)
  venueType?: VenueTypeEnum | null;

  @ApiProperty({ required: false, nullable: true, description: 'Nombre del local' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.NAME)
  @IsSafeText()
  @Trim({ emptyToNull: true })
  venueName?: string | null;

  @ApiProperty({ required: false, nullable: true, type: CreateAddressDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateAddressDto)
  address?: CreateAddressDto | null;

  @ApiProperty({ required: false, nullable: true, type: CreateTemplateScheduleDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateTemplateScheduleDto)
  schedule?: CreateTemplateScheduleDto | null;

  @ApiProperty({
    required: false,
    nullable: true,
    description: `Puestos, de 0 a ${JOB_OFFER_RULES.MAX_POSITIONS} (cada uno completo)`,
    type: [CreateJobPositionDto],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(JOB_OFFER_RULES.MAX_POSITIONS)
  @ValidateNested({ each: true })
  @Type(() => CreateJobPositionDto)
  positions?: CreateJobPositionDto[] | null;

  @ApiProperty({ required: false, nullable: true, type: CreateJobBenefitsDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateJobBenefitsDto)
  benefits?: CreateJobBenefitsDto | null;
}
