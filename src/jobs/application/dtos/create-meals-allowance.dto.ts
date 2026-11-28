//? Imports de codigo
import { Type } from 'class-transformer';
import { IsDefined, IsEnum, IsObject, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { CreateMoneyDto } from '@common/application/dtos';

import { MealsAllowanceUnitEnum } from '@jobs/domain/enums';

export class CreateMealsAllowanceDto {
  @ApiProperty({
    description: 'Importe de las dietas por persona (Required)',
    type: CreateMoneyDto,
  })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateMoneyDto)
  amount: CreateMoneyDto;

  @ApiProperty({
    description: 'PER_DAY (por día trabajado) | TOTAL (por todo el trabajo) (Required)',
    enum: MealsAllowanceUnitEnum,
    example: MealsAllowanceUnitEnum.PER_DAY,
  })
  @IsEnum(MealsAllowanceUnitEnum)
  unit: MealsAllowanceUnitEnum;
}
