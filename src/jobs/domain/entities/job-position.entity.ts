//? Imports de usuario
import { CreateMoneyType, MoneyEntity, MoneyInterface } from '@common/domain/entities';

import { DanceStyleEnum, SpecialtyEnum } from '@users/domain/enums';

import { JobErrors } from '@jobs/domain/exceptions';

export interface JobPositionInterface {
  //* Id propio: las postulaciones indicarán a qué puesto se postula (lo genera la BD)
  id?: string | null;
  specialty: SpecialtyEnum;
  //* Vacío = cualquier estilo
  danceStyles: DanceStyleEnum[];
  quantity: number;
  //* Pago fijo por persona por todo el trabajo
  pay: MoneyInterface;
}

export type CreateJobPositionType = Omit<JobPositionInterface, 'id' | 'danceStyles' | 'pay'> & {
  danceStyles?: DanceStyleEnum[];
  pay: CreateMoneyType;
};

/**
 * Perfil que busca la oferta: especialidad, estilos, cuántas personas y cuánto cobra cada una.
 */
export class JobPositionEntity {
  private readonly _id: string | null;
  private readonly _specialty: SpecialtyEnum;
  private readonly _danceStyles: DanceStyleEnum[];
  private readonly _quantity: number;
  private readonly _pay: MoneyEntity;

  //#region Constructor
  constructor(position: JobPositionInterface) {
    this._id = position.id ?? null;
    this._specialty = position.specialty;
    this._danceStyles = position.danceStyles;
    this._quantity = position.quantity;
    this._pay = position.pay instanceof MoneyEntity ? position.pay : new MoneyEntity(position.pay);
  }
  //#endregion

  //#region Getters
  public get id(): string | null {
    return this._id;
  }

  public get specialty(): SpecialtyEnum {
    return this._specialty;
  }

  public get danceStyles(): DanceStyleEnum[] {
    return this._danceStyles;
  }

  public get quantity(): number {
    return this._quantity;
  }

  public get pay(): MoneyEntity {
    return this._pay;
  }

  public get acceptsAnyStyle(): boolean {
    return this._danceStyles.length === 0;
  }
  //#endregion

  //#region Methods static
  /**
   * @throws {BaseException} 400 `JOB-INVALID_POSITIONS` si `quantity` no es un entero >= 1 o se repite un estilo.
   * @throws {BaseException} 400 si el pago no es un entero de céntimos > 0.
   */
  public static create(position: CreateJobPositionType): JobPositionEntity {
    //* Sin máximo de personas por puesto
    if (!Number.isSafeInteger(position.quantity) || position.quantity < 1) {
      throw JobErrors.invalidPositions('JOBS-DOM-ENT-JOB_POSI-001');
    }

    const DANCE_STYLES = position.danceStyles ?? [];

    if (new Set(DANCE_STYLES).size !== DANCE_STYLES.length) {
      throw JobErrors.invalidPositions('JOBS-DOM-ENT-JOB_POSI-002');
    }

    return new JobPositionEntity({
      specialty: position.specialty,
      danceStyles: DANCE_STYLES,
      quantity: position.quantity,
      pay: MoneyEntity.create(position.pay),
    });
  }
  //#endregion
}
