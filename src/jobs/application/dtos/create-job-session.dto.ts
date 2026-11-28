//? Imports de codigo
import { IsISO8601, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { DATE_YYYY_MM_DD, TIME_HH_MM } from '@common/application/constants';

export class CreateJobSessionDto {
  @ApiProperty({ description: 'Día de trabajo YYYY-MM-DD (Required)', example: '2026-12-18' })
  @IsString()
  @Matches(DATE_YYYY_MM_DD, { message: 'date must be a YYYY-MM-DD date' })
  @IsISO8601({ strict: true })
  date: string;

  @ApiProperty({ description: 'Hora local de inicio HH:mm (Required)', example: '22:00' })
  @IsString()
  @Matches(TIME_HH_MM, { message: 'startTime must be a HH:mm time' })
  startTime: string;

  @ApiProperty({
    description:
      'Hora local de fin HH:mm. Si es menor que startTime, termina al día siguiente (Required)',
    example: '01:00',
  })
  @IsString()
  @Matches(TIME_HH_MM, { message: 'endTime must be a HH:mm time' })
  endTime: string;
}
