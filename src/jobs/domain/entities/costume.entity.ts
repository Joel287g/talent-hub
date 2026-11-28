//? Imports de usuario
import { JobErrors } from '@jobs/domain/exceptions';

export interface CostumeInterface {
  //* true: lo aporta quien publica la oferta
  provided: boolean;
  //* Vestuario que debe conseguir cada persona (solo con `provided: false`)
  dressCode?: string | null;
}

export type CreateCostumeType = CostumeInterface;

export class CostumeEntity {
  private readonly _provided: boolean;
  private readonly _dressCode: string | null;

  //#region Constructor
  constructor(costume: CostumeInterface) {
    this._provided = costume.provided;
    this._dressCode = costume.dressCode ?? null;
  }
  //#endregion

  //#region Getters
  public get provided(): boolean {
    return this._provided;
  }

  public get dressCode(): string | null {
    return this._dressCode;
  }
  //#endregion

  //#region Methods static
  /**
   * @throws {BaseException} 400 `JOB-INVALID_BENEFITS` si se indica un dress code con el vestuario aportado.
   */
  public static create(costume: CreateCostumeType): CostumeEntity {
    const DRESS_CODE = costume.dressCode ?? null;

    //* Si lo aporta quien publica, no hay nada que conseguir
    if (costume.provided && DRESS_CODE !== null) {
      throw JobErrors.invalidBenefits('JOBS-DOM-ENT-COST-001');
    }

    return new CostumeEntity({ provided: costume.provided, dressCode: DRESS_CODE });
  }
  //#endregion
}
