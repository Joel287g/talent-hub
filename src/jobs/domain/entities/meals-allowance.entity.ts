//? Imports de usuario
import { CreateMoneyType, MoneyEntity, MoneyInterface } from '@common/domain/entities';

import { MealsAllowanceUnitEnum } from '@jobs/domain/enums';

export interface MealsAllowanceInterface {
  //* Siempre por persona
  amount: MoneyInterface;
  unit: MealsAllowanceUnitEnum;
}

export type CreateMealsAllowanceType = Omit<MealsAllowanceInterface, 'amount'> & {
  amount: CreateMoneyType;
};

/**
 * Dietas en dinero: un importe por persona, por día trabajado (`PER_DAY`) o por todo el trabajo (`TOTAL`).
 */
export class MealsAllowanceEntity {
  private readonly _amount: MoneyEntity;
  private readonly _unit: MealsAllowanceUnitEnum;

  //#region Constructor
  constructor(mealsAllowance: MealsAllowanceInterface) {
    this._amount =
      mealsAllowance.amount instanceof MoneyEntity
        ? mealsAllowance.amount
        : new MoneyEntity(mealsAllowance.amount);
    this._unit = mealsAllowance.unit;
  }
  //#endregion

  //#region Getters
  public get amount(): MoneyEntity {
    return this._amount;
  }

  public get unit(): MealsAllowanceUnitEnum {
    return this._unit;
  }
  //#endregion

  //#region Methods
  //? Total por persona en céntimos (ej. 15 €/día x 4 días = 6000)
  public totalFor(days: number): number {
    return this._unit === MealsAllowanceUnitEnum.PER_DAY
      ? this._amount.amount * days
      : this._amount.amount;
  }
  //#endregion

  //#region Methods static
  public static create(mealsAllowance: CreateMealsAllowanceType): MealsAllowanceEntity {
    return new MealsAllowanceEntity({
      amount: MoneyEntity.create(mealsAllowance.amount),
      unit: mealsAllowance.unit,
    });
  }
  //#endregion
}
