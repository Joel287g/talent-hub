//? Imports de codigo
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//? Imports de usuario
import { TEXT_MAX_LENGTH } from '@common/application/constants';
import { IsOptionalNotNull, IsSafeText, Trim } from '@common/application/decorators';

import { JobTemplateContentDto } from '@job-templates/application/dtos/job-template-content.dto';

/**
 * Body de `PATCH /job-templates/:id`. Edición parcial: los campos omitidos no cambian y `null` (o un texto
 * vacío) los borra. `address`, `schedule`, `positions` y `benefits` se reemplazan completos.
 *
 * //* `name` se puede omitir, pero no borrar: `@IsOptionalNotNull()` valida y rechaza el `null`.
 */
export class UpdateJobTemplateDto extends JobTemplateContentDto {
  @ApiProperty({ required: false, description: 'Nombre interno, único en el perfil' })
  @IsOptionalNotNull()
  @IsNotEmpty()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH.TITLE)
  @IsSafeText()
  @Trim()
  name?: string;
}
