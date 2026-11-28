//? Imports de usuario
import { UserEntity } from '@users/domain/entities';
import { ProfileTypeEnum } from '@users/domain/enums';

import { PublisherEntity } from '@jobs/domain/entities';

export interface TemplateOwnerInterface {
  userId: string;
  profileType: ProfileTypeEnum;
  //* Solo con `profileType: BUSINESS`
  businessProfileId?: string | null;
}

/**
 * Perfil dueño de una plantilla: el usuario y su perfil (personal o una de sus empresas).
 * Solo ese perfil la ve: el perfil personal no ve las de sus empresas ni una empresa las de otra.
 */
export class TemplateOwnerEntity {
  private readonly _userId: string;
  private readonly _profileType: ProfileTypeEnum;
  private readonly _businessProfileId: string | null;

  //#region Constructor
  constructor(owner: TemplateOwnerInterface) {
    this._userId = owner.userId;
    this._profileType = owner.profileType;
    this._businessProfileId = owner.businessProfileId ?? null;
  }
  //#endregion

  //#region Getters
  public get userId(): string {
    return this._userId;
  }

  public get profileType(): ProfileTypeEnum {
    return this._profileType;
  }

  public get businessProfileId(): string | null {
    return this._businessProfileId;
  }
  //#endregion

  //#region Methods
  /**
   * Mismo usuario **y** mismo perfil. Sirve también para comparar con el publicador de una oferta.
   */
  public isSameProfile(other: TemplateOwnerInterface): boolean {
    return (
      this._userId === other.userId &&
      this._profileType === other.profileType &&
      this._businessProfileId === (other.businessProfileId ?? null)
    );
  }
  //#endregion

  //#region Methods static
  /**
   * El dueño sale del perfil activo del usuario autenticado, nunca del body. Reutiliza la regla del
   * publicador de las ofertas (`PublisherEntity.fromActiveProfile`).
   *
   * @param {UserEntity} user - Usuario autenticado (ya persistido).
   * @throws {BaseException} 404 si el perfil activo no existe (sin perfil personal o sin empresas).
   */
  public static fromActiveProfile(user: UserEntity): TemplateOwnerEntity {
    const PUBLISHER = PublisherEntity.fromActiveProfile(user);

    return new TemplateOwnerEntity({
      userId: PUBLISHER.userId,
      profileType: PUBLISHER.profileType,
      businessProfileId: PUBLISHER.businessProfileId,
    });
  }
  //#endregion
}
