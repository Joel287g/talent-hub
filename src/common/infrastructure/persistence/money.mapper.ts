//? Imports de usuario
import { MoneyEntity, MoneyInterface } from '@common/domain/entities';
import { Money } from '@common/infrastructure/persistence/schemas';

export class MoneyMapper {
  /**
   * Transforma el documento crudo de MongoDB a una Entidad de Dominio pura.
   */
  public static toDomain(money: Money): MoneyEntity {
    return new MoneyEntity({ amount: money.amount, currency: money.currency });
  }

  /**
   * Transforma la Entidad de Dominio pura en un objeto plano que Mongoose pueda guardar.
   */
  public static toPersistence(money: MoneyEntity): Record<string, any> {
    return { amount: money.amount, currency: money.currency };
  }

  /**
   * Transforma la Entidad de Dominio pura en un objeto plano para la respuesta HTTP (en céntimos).
   */
  public static toResponse(money: MoneyEntity): MoneyInterface {
    return { amount: money.amount, currency: money.currency };
  }
}
