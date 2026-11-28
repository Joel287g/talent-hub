//? Imports de codigo
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { TEXT_MAX_LENGTH } from '@common/application/constants';
import { IsSafeText, Trim } from '@common/application/decorators';

import { JobTemplateContentDto } from '@job-templates/application/dtos/job-template-content.dto';

/**
 * Body de `POST /job-templates`: solo `name` es obligatorio.
 *
 * //! El dueño sale del perfil activo: si llega en el body, el `ValidationPipe` (`whitelist`) lo descarta.
 */
export class CreateJobTemplateDto extends JobTemplateContentDto {
  @ApiProperty({
    description: 'Nombre interno de la plantilla, único en el perfil (Required)',
    example: 'Gogós sábado noche',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.TITLE)
  @IsSafeText()
  @Trim()
  name: string;
}
