//? Imports de usuario
import { BaseException, BaseErrors } from '@common/domain/exceptions';

import { JobErrorsEnum } from '@jobs/domain/exceptions/enums';

class JobErrorsFactory extends BaseErrors {
  public notFound(code: string = 'JOBS-DOM-EXC-JOB_ERRO-001'): BaseException<JobErrorsEnum> {
    return new BaseException<JobErrorsEnum>(JobErrorsEnum.NOT_FOUND, 404, code);
  }

  //* Solo quien publicó la oferta puede renovarla o eliminarla
  public notOwner(code: string = 'JOBS-DOM-EXC-JOB_ERRO-002'): BaseException<JobErrorsEnum> {
    return new BaseException<JobErrorsEnum>(JobErrorsEnum.NOT_OWNER, 403, code);
  }

  public alreadyCancelled(
    code: string = 'JOBS-DOM-EXC-JOB_ERRO-003',
  ): BaseException<JobErrorsEnum> {
    return new BaseException<JobErrorsEnum>(JobErrorsEnum.ALREADY_CANCELLED, 409, code);
  }

  //* El trabajo ya ha empezado: no se puede renovar
  public alreadyStarted(code: string = 'JOBS-DOM-EXC-JOB_ERRO-004'): BaseException<JobErrorsEnum> {
    return new BaseException<JobErrorsEnum>(JobErrorsEnum.ALREADY_STARTED, 409, code);
  }

  public invalidSchedule(code: string = 'JOBS-DOM-EXC-JOB_ERRO-005'): BaseException<JobErrorsEnum> {
    return new BaseException<JobErrorsEnum>(JobErrorsEnum.INVALID_SCHEDULE, 400, code);
  }

  public invalidPositions(
    code: string = 'JOBS-DOM-EXC-JOB_ERRO-006',
  ): BaseException<JobErrorsEnum> {
    return new BaseException<JobErrorsEnum>(JobErrorsEnum.INVALID_POSITIONS, 400, code);
  }

  public invalidBenefits(code: string = 'JOBS-DOM-EXC-JOB_ERRO-007'): BaseException<JobErrorsEnum> {
    return new BaseException<JobErrorsEnum>(JobErrorsEnum.INVALID_BENEFITS, 400, code);
  }
}

//* Solo se exporta la instancia, nunca la clase
export const JobErrors = new JobErrorsFactory();
