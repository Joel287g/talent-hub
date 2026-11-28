//? Imports de codigo
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDefined,
  IsEnum,
  IsNotEmpty,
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

import { CreateJobBenefitsDto } from '@jobs/application/dtos/create-job-benefits.dto';
import { CreateJobPositionDto } from '@jobs/application/dtos/create-job-position.dto';
import { CreateJobScheduleDto } from '@jobs/application/dtos/create-job-schedule.dto';
import { JOB_OFFER_RULES } from '@jobs/domain/constants';
import { VenueTypeEnum } from '@jobs/domain/enums';

/**
 * Body de `POST /job-offers`.
 *
 * //! El publicador (sale del perfil activo) y los campos de control (`status`, `publishedAt`, `expiresAt`,
 * //! `renewedAt`, `cancelledAt`) no se envían: el `ValidationPipe` (`whitelist`) los descarta.
 */
export class CreateJobOfferDto {
  @ApiProperty({
    description: 'Título de la oferta (Required)',
    example: 'Gogó para noche de sábado en tetería',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.TITLE)
  @IsSafeText()
  @Trim()
  title: string;

  @ApiProperty({ description: 'Descripción del trabajo (Required)' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.LONG_TEXT)
  @IsSafeText({ multiline: true })
  @Trim()
  description: string;

  @ApiProperty({ required: false, nullable: true, description: 'Requisitos (opcional)' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.LONG_TEXT)
  @IsSafeText({ multiline: true })
  @Trim({ emptyToNull: true })
  requirements?: string | null;

  @ApiProperty({
    description: 'Tipo de lugar (Required)',
    enum: VenueTypeEnum,
    example: VenueTypeEnum.HOOKAH_LOUNGE,
  })
  @IsEnum(VenueTypeEnum)
  venueType: VenueTypeEnum;

  @ApiProperty({ required: false, nullable: true, description: 'Nombre del local (opcional)' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.NAME)
  @IsSafeText()
  @Trim({ emptyToNull: true })
  venueName?: string | null;

  @ApiProperty({ description: 'Dónde se trabaja (Required)', type: CreateAddressDto })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateAddressDto)
  address: CreateAddressDto;

  @ApiProperty({ description: 'Días y horarios (Required)', type: CreateJobScheduleDto })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateJobScheduleDto)
  schedule: CreateJobScheduleDto;

  @ApiProperty({
    description: `Puestos que se buscan, de 1 a ${JOB_OFFER_RULES.MAX_POSITIONS} (Required)`,
    type: [CreateJobPositionDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(JOB_OFFER_RULES.MAX_POSITIONS)
  @ValidateNested({ each: true })
  @Type(() => CreateJobPositionDto)
  positions: CreateJobPositionDto[];

  @ApiProperty({
    description: 'Gasolina, alojamiento, dietas y vestuario (Required)',
    type: CreateJobBenefitsDto,
  })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateJobBenefitsDto)
  benefits: CreateJobBenefitsDto;
}
