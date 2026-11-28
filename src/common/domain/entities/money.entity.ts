//? Imports de usuario
import { CurrencyEnum } from '@common/domain/enums';
import { CommonErrors } from '@common/domain/exceptions';

export interface MoneyInterface {
  //* Céntimos: entero y > 0 (80 € = 8000). Evita los errores de redondeo de los decimales
  amount: number;
  currency: CurrencyEnum;
}

export type CreateMoneyType = Omit<MoneyInterface, 'currency'> & {
  currency?: CurrencyEnum;
};

/**
 * Objeto de valor de un importe. Sin identidad: dos importes iguales son el mismo valor.
 */
export class MoneyEntity {
  private readonly _amount: number;
  private readonly _currency: CurrencyEnum;

  //#region Constructor
  constructor(money: MoneyInterface) {
    this._amount = money.amount;
    this._currency = money.currency;
  }
  //#endregion

  //#region Getters
  public get amount(): number {
    return this._amount;
  }

  public get currency(): CurrencyEnum {
    return this._currency;
  }
  //#endregion

  //#region Methods
  public equals(other: MoneyEntity): boolean {
    return this._amount === other.amount && this._currency === other.currency;
  }
  //#endregion

  //#region Methods static
  /**
   * @throws {BaseException} 400 si el importe no es un entero de céntimos mayor que 0.
   */
  public static create(money: CreateMoneyType): MoneyEntity {
    //* No hay importes gratuitos ni fracciones de céntimo
    if (!Number.isSafeInteger(money.amount) || money.amount <= 0) {
      throw CommonErrors.badRequestException('COMM-DOM-ENT-MONE-001');
    }

    return new MoneyEntity({
      amount: money.amount,
      currency: money.currency ?? CurrencyEnum.EUR,
    });
  }
  //#endregion
}
