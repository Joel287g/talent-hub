//? Imports de codigo
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDefined,
  IsEnum,
  IsObject,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { IsAbsentWhen, IsRequiredWhen } from '@common/application/decorators';
import { CreateMoneyDto } from '@common/application/dtos';

import { CreateCostumeDto } from '@jobs/application/dtos/create-costume.dto';
import { CreateMealsAllowanceDto } from '@jobs/application/dtos/create-meals-allowance.dto';
import { MealsEnum } from '@jobs/domain/enums';

export class CreateJobBenefitsDto {
  @ApiProperty({
    required: false,
    nullable: true,
    description:
      'Gasolina: máximo que se paga a cada persona que conduce hasta el trabajo (opcional)',
    type: CreateMoneyDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateMoneyDto)
  maxFuelAllowance?: CreateMoneyDto | null;

  @ApiProperty({ description: 'Ofrece alojamiento (Required)', example: true })
  @IsDefined()
  @IsBoolean()
  accommodation: boolean;

  @ApiProperty({
    description: 'NONE | ALLOWANCE (dinero) | PROVIDED (comida) (Required)',
    enum: MealsEnum,
    example: MealsEnum.ALLOWANCE,
  })
  @IsEnum(MealsEnum)
  meals: MealsEnum;

  @ApiProperty({
    required: false,
    nullable: true,
    description: 'Dietas en dinero: obligatorio con meals ALLOWANCE y prohibido en otro caso',
    type: CreateMealsAllowanceDto,
  })
  @IsRequiredWhen<CreateJobBenefitsDto>('meals', MealsEnum.ALLOWANCE)
  @IsAbsentWhen<CreateJobBenefitsDto>('meals', MealsEnum.NONE)
  @IsAbsentWhen<CreateJobBenefitsDto>('meals', MealsEnum.PROVIDED)
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateMealsAllowanceDto)
  mealsAllowance?: CreateMealsAllowanceDto | null;

  @ApiProperty({ description: 'Vestuario (Required)', type: CreateCostumeDto })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateCostumeDto)
  costume: CreateCostumeDto;
}
