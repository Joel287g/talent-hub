//? Imports de codigo
import { IsOptional, IsString, IsTimeZone, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { TIME_HH_MM } from '@common/application/constants';

const TIME_MESSAGE = 'must be a 24 h time (HH:mm)';

/**
 * Horario habitual de la plantilla: zona horaria y, opcionalmente, las horas. **Sin fechas**: se eligen al
 * publicar cada oferta (si llegan, el `ValidationPipe` las descarta).
 *
 * //* Que `startTime` y `endTime` lleguen juntos y sean distintos lo valida la entidad.
 */
export class CreateTemplateScheduleDto {
  @ApiProperty({ description: 'Zona horaria IANA (Required)', example: 'Europe/Madrid' })
  @IsString()
  @IsTimeZone()
  timezone: string;

  @ApiProperty({
    required: false,
    nullable: true,
    description: 'Hora de inicio HH:mm (opcional, junto a endTime)',
    example: '23:30',
  })
  @IsOptional()
  @IsString()
  @Matches(TIME_HH_MM, { message: `startTime ${TIME_MESSAGE}` })
  startTime?: string | null;

  @ApiProperty({
    required: false,
    nullable: true,
    description: 'Hora de fin HH:mm; si es menor que startTime, termina al día siguiente',
    example: '05:00',
  })
  @IsOptional()
  @IsString()
  @Matches(TIME_HH_MM, { message: `endTime ${TIME_MESSAGE}` })
  endTime?: string | null;
}
