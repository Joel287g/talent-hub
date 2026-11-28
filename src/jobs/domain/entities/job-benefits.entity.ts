//? Imports de usuario
import { CreateMoneyType, MoneyEntity, MoneyInterface } from '@common/domain/entities';

import {
  CostumeEntity,
  CostumeInterface,
  CreateCostumeType,
} from '@jobs/domain/entities/costume.entity';
import {
  CreateMealsAllowanceType,
  MealsAllowanceEntity,
  MealsAllowanceInterface,
} from '@jobs/domain/entities/meals-allowance.entity';
import { MealsEnum } from '@jobs/domain/enums';
import { JobErrors } from '@jobs/domain/exceptions';

export interface JobBenefitsInterface {
  //* Gasolina: máximo por persona que conduce hasta el trabajo
  maxFuelAllowance?: MoneyInterface | null;
  accommodation: boolean;
  meals: MealsEnum;
  mealsAllowance?: MealsAllowanceInterface | null;
  costume: CostumeInterface;
}

export type CreateJobBenefitsType = Omit<
  JobBenefitsInterface,
  'maxFuelAllowance' | 'mealsAllowance' | 'costume'
> & {
  maxFuelAllowance?: CreateMoneyType | null;
  mealsAllowance?: CreateMealsAllowanceType | null;
  costume: CreateCostumeType;
};

/**
 * Lo que ofrece la oferta además del pago: gasolina, alojamiento, dietas y vestuario.
 */
export class JobBenefitsEntity {
  private readonly _maxFuelAllowance: MoneyEntity | null;
  private readonly _accommodation: boolean;
  private readonly _meals: MealsEnum;
  private readonly _mealsAllowance: MealsAllowanceEntity | null;
  private readonly _costume: CostumeEntity;

  //#region Constructor
  constructor(benefits: JobBenefitsInterface) {
    this._maxFuelAllowance = benefits.maxFuelAllowance
      ? benefits.maxFuelAllowance instanceof MoneyEntity
        ? benefits.maxFuelAllowance
        : new MoneyEntity(benefits.maxFuelAllowance)
      : null;
    this._accommodation = benefits.accommodation;
    this._meals = benefits.meals;
    this._mealsAllowance = benefits.mealsAllowance
      ? benefits.mealsAllowance instanceof MealsAllowanceEntity
        ? benefits.mealsAllowance
        : new MealsAllowanceEntity(benefits.mealsAllowance)
      : null;
    this._costume =
      benefits.costume instanceof CostumeEntity
        ? benefits.costume
        : new CostumeEntity(benefits.costume);
  }
  //#endregion

  //#region Getters
  public get maxFuelAllowance(): MoneyEntity | null {
    return this._maxFuelAllowance;
  }

  public get accommodation(): boolean {
    return this._accommodation;
  }

  public get meals(): MealsEnum {
    return this._meals;
  }

  public get mealsAllowance(): MealsAllowanceEntity | null {
    return this._mealsAllowance;
  }

  public get costume(): CostumeEntity {
    return this._costume;
  }
  //#endregion

  //#region Methods static
  /**
   * @throws {BaseException} 400 `JOB-INVALID_BENEFITS` si las dietas en dinero no encajan con `meals`
   * o el vestuario aportado lleva dress code.
   * @throws {BaseException} 400 si un importe no es un entero de céntimos > 0.
   */
  public static create(benefits: CreateJobBenefitsType): JobBenefitsEntity {
    const MEALS_ALLOWANCE = benefits.mealsAllowance ?? null;

    //* El importe de las dietas solo existe (y es obligatorio) si se dan en dinero
    if ((benefits.meals === MealsEnum.ALLOWANCE) !== (MEALS_ALLOWANCE !== null)) {
      throw JobErrors.invalidBenefits('JOBS-DOM-ENT-JOB_BENE-001');
    }

    return new JobBenefitsEntity({
      maxFuelAllowance: benefits.maxFuelAllowance
        ? MoneyEntity.create(benefits.maxFuelAllowance)
        : null,
      accommodation: benefits.accommodation,
      meals: benefits.meals,
      mealsAllowance: MEALS_ALLOWANCE ? MealsAllowanceEntity.create(MEALS_ALLOWANCE) : null,
      costume: CostumeEntity.create(benefits.costume),
    });
  }
  //#endregion
}
