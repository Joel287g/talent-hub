//? Imports de codigo
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { TEXT_MAX_LENGTH } from '@common/application/constants';
import { IsSafeText, Trim } from '@common/application/decorators';

/**
 * Body de `POST /job-templates/from-offer/:offerId`: solo el nombre. El contenido se copia de la oferta.
 */
export class CreateJobTemplateFromOfferDto {
  @ApiProperty({
    description: 'Nombre interno de la plantilla, único en el perfil (Required)',
    example: 'Gogós Nochevieja Kapital',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.TITLE)
  @IsSafeText()
  @Trim()
  name: string;
}
