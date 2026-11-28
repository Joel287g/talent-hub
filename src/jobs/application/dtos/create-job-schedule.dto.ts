//? Imports de codigo
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDefined,
  IsISO8601,
  IsString,
  IsTimeZone,
  Matches,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { DATE_YYYY_MM_DD, TIME_HH_MM } from '@common/application/constants';
import { IsAbsentWhen, IsRequiredWhen } from '@common/application/decorators';

import { CreateJobSessionDto } from '@jobs/application/dtos/create-job-session.dto';
import { JOB_OFFER_RULES } from '@jobs/domain/constants';

/**
 * Horario de la oferta. Dos formas excluyentes, según `sameHoursEveryDay`:
 *
 * - `true`: `startDate`, `endDate`, `startTime` y `endTime` (el backend genera una sesión por día). Sin `sessions`.
 * - `false`: `sessions` (días sueltos, cada uno con su horario). Sin rango ni horas.
 *
 * //* Las reglas que cruzan sesiones (días repetidos, solapes, duración máxima, ya empezado) las valida la entidad.
 */
export class CreateJobScheduleDto {
  @ApiProperty({ description: 'Zona horaria IANA (Required)', example: 'Europe/Madrid' })
  @IsString()
  @IsTimeZone()
  timezone: string;

  @ApiProperty({ description: 'Todos los días con el mismo horario (Required)', example: true })
  @IsDefined()
  @IsBoolean()
  sameHoursEveryDay: boolean;

  //? Con sameHoursEveryDay: true
  @ApiProperty({
    required: false,
    description: 'Primer día YYYY-MM-DD (solo con sameHoursEveryDay)',
    example: '2026-12-04',
  })
  @IsRequiredWhen<CreateJobScheduleDto>('sameHoursEveryDay', true)
  @IsAbsentWhen<CreateJobScheduleDto>('sameHoursEveryDay', false)
  @IsString()
  @Matches(DATE_YYYY_MM_DD, { message: 'startDate must be a YYYY-MM-DD date' })
  @IsISO8601({ strict: true })
  startDate?: string;

  @ApiProperty({
    required: false,
    description: 'Último día YYYY-MM-DD (solo con sameHoursEveryDay)',
    example: '2026-12-06',
  })
  @IsRequiredWhen<CreateJobScheduleDto>('sameHoursEveryDay', true)
  @IsAbsentWhen<CreateJobScheduleDto>('sameHoursEveryDay', false)
  @IsString()
  @Matches(DATE_YYYY_MM_DD, { message: 'endDate must be a YYYY-MM-DD date' })
  @IsISO8601({ strict: true })
  endDate?: string;

  @ApiProperty({
    required: false,
    description: 'Hora local HH:mm (solo con sameHoursEveryDay)',
    example: '03:00',
  })
  @IsRequiredWhen<CreateJobScheduleDto>('sameHoursEveryDay', true)
  @IsAbsentWhen<CreateJobScheduleDto>('sameHoursEveryDay', false)
  @IsString()
  @Matches(TIME_HH_MM, { message: 'startTime must be a HH:mm time' })
  startTime?: string;

  @ApiProperty({
    required: false,
    description: 'Hora local HH:mm (solo con sameHoursEveryDay)',
    example: '05:00',
  })
  @IsRequiredWhen<CreateJobScheduleDto>('sameHoursEveryDay', true)
  @IsAbsentWhen<CreateJobScheduleDto>('sameHoursEveryDay', false)
  @IsString()
  @Matches(TIME_HH_MM, { message: 'endTime must be a HH:mm time' })
  endTime?: string;

  //? Con sameHoursEveryDay: false
  @ApiProperty({
    required: false,
    description: `Días sueltos (solo sin sameHoursEveryDay), de 1 a ${JOB_OFFER_RULES.MAX_SESSIONS}`,
    type: [CreateJobSessionDto],
  })
  @IsRequiredWhen<CreateJobScheduleDto>('sameHoursEveryDay', false)
  @IsAbsentWhen<CreateJobScheduleDto>('sameHoursEveryDay', true)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(JOB_OFFER_RULES.MAX_SESSIONS)
  @ValidateNested({ each: true })
  @Type(() => CreateJobSessionDto)
  sessions?: CreateJobSessionDto[];
}
