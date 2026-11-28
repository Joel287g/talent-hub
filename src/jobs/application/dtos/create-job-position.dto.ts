//? Imports de codigo
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDefined,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { CreateMoneyDto } from '@common/application/dtos';

import { DanceStyleEnum, SpecialtyEnum } from '@users/domain/enums';

export class CreateJobPositionDto {
  @ApiProperty({
    description: 'Especialidad que se busca (Required)',
    enum: SpecialtyEnum,
    example: SpecialtyEnum.GOGO,
  })
  @IsEnum(SpecialtyEnum)
  specialty: SpecialtyEnum;

  @ApiProperty({
    required: false,
    description: 'Estilos que se buscan. Vacío u omitido = cualquier estilo',
    enum: DanceStyleEnum,
    isArray: true,
    default: [],
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(DanceStyleEnum, { each: true })
  danceStyles?: DanceStyleEnum[];

  @ApiProperty({
    description: 'Personas que se buscan, entero >= 1 (Required)',
    minimum: 1,
    example: 2,
  })
  @IsInt()
  @Min(1)
  @Max(Number.MAX_SAFE_INTEGER)
  quantity: number;

  @ApiProperty({
    description: 'Pago fijo por persona por todo el trabajo (Required)',
    type: CreateMoneyDto,
  })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateMoneyDto)
  pay: CreateMoneyDto;
}
