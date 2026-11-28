//? Imports de codigo
import { ValidateIf } from 'class-validator';

/**
 * Valida la propiedad cuando otra propiedad del mismo DTO tiene un valor concreto (y entonces es obligatoria),
 * o cuando llega informada aunque no toque (para que `@IsAbsentWhen()` la rechace).
 * Un `null` fuera de su caso equivale a no informarla.
 *
 * Ej: `mealsAllowance` obligatorio si `meals` es `ALLOWANCE`:
 *
 * ```typescript
 * @IsRequiredWhen<Dto>('meals', MealsEnum.ALLOWANCE)
 * @IsAbsentWhen<Dto>('meals', MealsEnum.NONE)
 * @IsDefined()
 * ```
 *
 * //! Sustituye a un `@ValidateIf()` que solo mire la otra propiedad: ese dejaría sin validar un dato informado.
 *
 * @param {string} property - Propiedad del DTO que se compara.
 * @param {unknown} value - Valor de `property` con el que esta propiedad es obligatoria.
 */
export const IsRequiredWhen = <TDto>(
  property: keyof TDto & string,
  value: unknown,
): PropertyDecorator =>
  ValidateIf(
    (object: TDto, current: unknown) =>
      object[property] === value || (current !== undefined && current !== null),
  );
