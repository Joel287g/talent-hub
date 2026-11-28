//? Imports de codigo
import {
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { DATE_YYYY_MM_DD, TEXT_MAX_LENGTH } from '@common/application/constants';
import { IsSafeText, Trim } from '@common/application/decorators';
import { PaginationDto } from '@common/application/dtos';

import { DanceStyleEnum, SpecialtyEnum } from '@users/domain/enums';

import { VenueTypeEnum } from '@jobs/domain/enums';

/**
 * Query string de `GET /job-offers` (listado público). Todos los filtros son opcionales.
 *
 * //TODO: Normalizar la ciudad (mayúsculas, tildes) cuando se decida cómo buscarla
 */
export class FindPublicJobOffersDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'Ciudad del trabajo', example: 'Madrid' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(TEXT_MAX_LENGTH.CITY)
  @IsSafeText()
  @Trim()
  city?: string;

  @ApiProperty({ required: false, enum: SpecialtyEnum })
  @IsOptional()
  @IsEnum(SpecialtyEnum)
  specialty?: SpecialtyEnum;

  @ApiProperty({
    required: false,
    enum: DanceStyleEnum,
    description: 'Incluye los puestos de cualquier estilo',
  })
  @IsOptional()
  @IsEnum(DanceStyleEnum)
  danceStyle?: DanceStyleEnum;

  @ApiProperty({ required: false, enum: VenueTypeEnum })
  @IsOptional()
  @IsEnum(VenueTypeEnum)
  venueType?: VenueTypeEnum;

  @ApiProperty({
    required: false,
    description: 'Trabajos que empiezan a partir de este día (YYYY-MM-DD)',
    example: '2026-12-01',
  })
  @IsOptional()
  @IsString()
  @Matches(DATE_YYYY_MM_DD, { message: 'from must be a YYYY-MM-DD date' })
  @IsISO8601({ strict: true })
  from?: string;

  @ApiProperty({
    required: false,
    description: 'Trabajos que terminan como tarde este día (YYYY-MM-DD)',
    example: '2026-12-31',
  })
  @IsOptional()
  @IsString()
  @Matches(DATE_YYYY_MM_DD, { message: 'to must be a YYYY-MM-DD date' })
  @IsISO8601({ strict: true })
  to?: string;
}
