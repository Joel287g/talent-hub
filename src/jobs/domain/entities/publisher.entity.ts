//? Imports de usuario
import { UserEntity } from '@users/domain/entities';
import { ProfileTypeEnum } from '@users/domain/enums';
import { UserErrors } from '@users/domain/exceptions';

export interface PublisherInterface {
  userId: string;
  profileType: ProfileTypeEnum;
  //* Solo con `profileType: BUSINESS`
  businessProfileId?: string | null;
}

/**
 * Quién publica la oferta: el usuario y el perfil (personal o una de sus empresas) con el que la publica.
 */
export class PublisherEntity {
  private readonly _userId: string;
  private readonly _profileType: ProfileTypeEnum;
  private readonly _businessProfileId: string | null;

  //#region Constructor
  constructor(publisher: PublisherInterface) {
    this._userId = publisher.userId;
    this._profileType = publisher.profileType;
    this._businessProfileId = publisher.businessProfileId ?? null;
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
  public isUser(userId: string): boolean {
    return this._userId === userId;
  }
  //#endregion

  //#region Methods static
  /**
   * El publicador sale siempre del perfil activo del usuario autenticado, nunca del body:
   * así nadie puede publicar en nombre de una empresa ajena.
   *
   * @param {UserEntity} user - Usuario autenticado (ya persistido).
   * @throws {BaseException} 404 si el perfil activo no existe (sin perfil personal o sin empresas).
   */
  public static fromActiveProfile(user: UserEntity): PublisherEntity {
    if (user.activeProfileType === ProfileTypeEnum.PERSONAL) {
      if (!user.personalProfile) {
        throw UserErrors.personalProfileNotFound('JOBS-DOM-ENT-PUBL-001');
      }

      return new PublisherEntity({
        userId: user.id as string,
        profileType: ProfileTypeEnum.PERSONAL,
        businessProfileId: null,
      });
    }

    //* `activeBusinessProfileId` ya resuelve a la primera empresa si no hay ninguna guardada
    const BUSINESS_PROFILE_ID = user.activeBusinessProfileId;

    if (!BUSINESS_PROFILE_ID) {
      throw UserErrors.businessProfileNotFound('JOBS-DOM-ENT-PUBL-002');
    }

    return new PublisherEntity({
      userId: user.id as string,
      profileType: ProfileTypeEnum.BUSINESS,
      businessProfileId: BUSINESS_PROFILE_ID,
    });
  }
  //#endregion
}
