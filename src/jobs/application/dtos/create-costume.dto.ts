//? Imports de codigo
import { IsBoolean, IsDefined, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { TEXT_MAX_LENGTH } from '@common/application/constants';
import { IsAbsentWhen, IsSafeText, Trim } from '@common/application/decorators';

export class CreateCostumeDto {
  @ApiProperty({
    description: 'true: lo aporta quien publica la oferta (Required)',
    example: false,
  })
  @IsDefined()
  @IsBoolean()
  provided: boolean;

  @ApiProperty({
    required: false,
    nullable: true,
    description: 'Vestuario que debe conseguir cada persona. Solo con provided: false (opcional)',
    example: 'Conjunto negro de dos piezas y tacones',
  })
  //! Si lo aporta quien publica, no hay nada que conseguir
  @IsAbsentWhen<CreateCostumeDto>('provided', true)
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.DRESS_CODE)
  @IsSafeText()
  @Trim({ emptyToNull: true })
  dressCode?: string | null;
}
