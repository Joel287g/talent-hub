//? Imports de usuario
import { BaseException, BaseErrors } from '@common/domain/exceptions';

import { JobTemplateErrorsEnum } from '@job-templates/domain/exceptions/enums';

class JobTemplateErrorsFactory extends BaseErrors {
  //* También cuando la plantilla es de otro perfil: no se revela que existe
  public notFound(
    code: string = 'JOB_TEMP-DOM-EXC-JOB_TEMP_ERRO-001',
  ): BaseException<JobTemplateErrorsEnum> {
    return new BaseException<JobTemplateErrorsEnum>(JobTemplateErrorsEnum.NOT_FOUND, 404, code);
  }

  //* El perfil ya tiene una plantilla con ese nombre (sin distinguir mayúsculas ni tildes)
  public nameAlreadyExists(
    code: string = 'JOB_TEMP-DOM-EXC-JOB_TEMP_ERRO-002',
  ): BaseException<JobTemplateErrorsEnum> {
    return new BaseException<JobTemplateErrorsEnum>(
      JobTemplateErrorsEnum.NAME_ALREADY_EXISTS,
      409,
      code,
    );
  }

  //* El perfil ya tiene el máximo de plantillas (`JOB_TEMPLATE_RULES.MAX_TEMPLATES_PER_PROFILE`)
  public limitReached(
    code: string = 'JOB_TEMP-DOM-EXC-JOB_TEMP_ERRO-003',
  ): BaseException<JobTemplateErrorsEnum> {
    return new BaseException<JobTemplateErrorsEnum>(JobTemplateErrorsEnum.LIMIT_REACHED, 409, code);
  }

  public invalidName(
    code: string = 'JOB_TEMP-DOM-EXC-JOB_TEMP_ERRO-004',
  ): BaseException<JobTemplateErrorsEnum> {
    return new BaseException<JobTemplateErrorsEnum>(JobTemplateErrorsEnum.INVALID_NAME, 400, code);
  }

  public invalidSchedule(
    code: string = 'JOB_TEMP-DOM-EXC-JOB_TEMP_ERRO-005',
  ): BaseException<JobTemplateErrorsEnum> {
    return new BaseException<JobTemplateErrorsEnum>(
      JobTemplateErrorsEnum.INVALID_SCHEDULE,
      400,
      code,
    );
  }

  public nothingToUpdate(
    code: string = 'JOB_TEMP-DOM-EXC-JOB_TEMP_ERRO-006',
  ): BaseException<JobTemplateErrorsEnum> {
    return new BaseException<JobTemplateErrorsEnum>(
      JobTemplateErrorsEnum.NOTHING_TO_UPDATE,
      400,
      code,
    );
  }
}

//* Solo se exporta la instancia, nunca la clase
export const JobTemplateErrors = new JobTemplateErrorsFactory();
