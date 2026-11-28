//? Imports de codigo
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { CurrencyEnum } from '@common/domain/enums';

export class CreateMoneyDto {
  @ApiProperty({
    description: 'Importe en céntimos, entero y mayor que 0 (80 € = 8000) (Required)',
    required: true,
    example: 8000,
  })
  @IsInt()
  @Min(1)
  @Max(Number.MAX_SAFE_INTEGER)
  amount: number;

  @ApiProperty({
    description: 'Moneda ISO 4217. Solo EUR en el MVP',
    required: false,
    enum: CurrencyEnum,
    default: CurrencyEnum.EUR,
  })
  @IsOptional()
  @IsEnum(CurrencyEnum)
  currency?: CurrencyEnum;
}
