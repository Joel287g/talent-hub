# 💼 Guía de Ofertas de Empleo

Este documento describe cómo se publican, consultan, renuevan y eliminan las ofertas de empleo en **Talent Hub**. El modelo de datos completo, las reglas de integridad y los ejemplos de body están en el [Diagrama ER (sección 2)](../architecture/entity-relationship-diagram.md#2-job-offers).

> Todas las rutas son protegidas: requieren el JWT del backend en la cabecera `authorization` (ver [Autenticación](./authentication.md)).

---

## 1. Ubicación Arquitectónica

```text
src/
 ├── common/
 │   ├── domain/entities/money.entity.ts            # MoneyEntity (céntimos enteros > 0)
 │   ├── domain/interfaces/pagination.interface.ts  # PaginationType / PaginatedType
 │   ├── application/dtos/                          # CreateMoneyDto, PaginationDto
 │   ├── application/decorators/                    # IsRequiredWhen + IsAbsentWhen
 │   └── infrastructure/persistence/money.mapper.ts # MoneyMapper
 └── jobs/
     ├── domain/
     │   ├── constants/       # JOB_OFFER_RULES (10 puestos, 14 días, 3 meses, 92 sesiones)
     │   ├── entities/        # JobOfferEntity (raíz), PublisherEntity, JobScheduleEntity, ...
     │   ├── enums/           # VenueTypeEnum, JobOfferStatusEnum, MealsEnum, MealsAllowanceUnitEnum
     │   ├── exceptions/      # JobErrors (JOB-*)
     │   ├── helpers/         # Días de calendario y zonas horarias IANA (Intl)
     │   └── repositories/    # JOB_OFFERS_REPOSITORY (sin update genérico)
     ├── application/
     │   ├── dtos/            # CreateJobOfferDto (+ anidados), FindPublicJobOffersDto
     │   └── use-cases/       # Create, Find, FindPublic, FindMy, Renew, Cancel
     ├── infrastructure/
     │   ├── controllers/     # JobOffersController (/job-offers)
     │   └── persistence/     # JobOfferMapper, MongoDBJobOffersRepository, schemas/
     └── jobs.module.ts
```

- `jobs` importa el **dominio** de `users` (`UserEntity`, `SpecialtyEnum`, `DanceStyleEnum`, `ProfileTypeEnum`, `UserErrors`), nunca su infraestructura.
- Cada flujo tiene un único caso de uso, así que el controlador los llama directamente, sin servicios intermedios.

---

## 2. Endpoints

| Ruta                            | Caso de uso                  | Respuesta                    |
| :------------------------------ | :--------------------------- | :--------------------------- |
| `POST /api/job-offers`          | `CreateJobOfferUseCase`      | **201** oferta               |
| `GET /api/job-offers`           | `FindPublicJobOffersUseCase` | **200** página de ofertas    |
| `GET /api/job-offers/me`        | `FindMyJobOffersUseCase`     | **200** página de ofertas    |
| `GET /api/job-offers/:id`       | `FindJobOfferUseCase`        | **200** oferta               |
| `POST /api/job-offers/:id/renew`| `RenewJobOfferUseCase`       | **200** oferta               |
| `DELETE /api/job-offers/:id`    | `CancelJobOfferUseCase`      | **200** oferta (`CANCELLED`) |

> //! **No hay endpoint de edición.** Las ofertas son inmutables para proteger a los artistas que se postulan: para cambiar algo, se elimina y se crea otra.

### Publicar (`POST /job-offers`)

- El body es `CreateJobOfferDto` (ejemplos en el [Diagrama ER](../architecture/entity-relationship-diagram.md#ejemplos)).
- **El publicador sale del perfil activo** (`PublisherEntity.fromActiveProfile`): perfil personal o la empresa activa. Para publicar como otra empresa, antes se cambia el perfil activo (`PATCH /users/me/active-profile`).
- `publisher`, `status`, `publishedAt`, `expiresAt`, `renewedAt` y `cancelledAt` los pone el backend; si llegan en el body, el `ValidationPipe` (`whitelist`) los descarta.
- Se publica al crearla (`PUBLISHED`) y `expiresAt` = ahora + 14 días, o el inicio del trabajo si llega antes.

### Listado público (`GET /job-offers`)

Solo ofertas `PUBLISHED` con `expiresAt > ahora`, las más recientes primero (`publishedAt` descendente). Query (`FindPublicJobOffersDto`), todo opcional:

| Parámetro    | Filtro                                                                                          |
| :----------- | :---------------------------------------------------------------------------------------------- |
| `page`       | Página (>= 1, por defecto 1)                                                                    |
| `limit`      | Tamaño de página (1..50, por defecto 20)                                                        |
| `city`       | `address.city` sin distinguir mayúsculas ni tildes (`valencia`, `SÓRIA`): collation `es`, strength 1 |
| `specialty`  | Algún puesto con esa especialidad                                                               |
| `danceStyle` | Algún puesto con ese estilo **o sin estilos** (acepta cualquiera)                              |
| `venueType`  | Tipo de lugar                                                                                   |
| `from` / `to`| Trabajos que empiezan desde `from` / terminan como tarde `to` (`YYYY-MM-DD`)                    |

- `specialty` y `danceStyle` se exigen **en el mismo puesto** (`$elemMatch`): `INSTRUCTOR` + `HEELS` no encuentra una oferta con un instructor de salsa y una bailarina de heels.
- Respuesta paginada: `{ items, total, page, limit }`.

### Mis ofertas (`GET /job-offers/me`)

Las ofertas publicadas por el usuario con cualquiera de sus perfiles, **incluidas las caducadas y canceladas**, de la más reciente a la más antigua. Solo `page` y `limit`.

### Detalle (`GET /job-offers/:id`)

`JobOfferEntity.isVisibleTo(userId)`: se ve mientras es pública, y siempre si es propia. Si es ajena y está caducada o cancelada, responde **404**, igual que si no existiera (no revela que existe).

### Renovar (`POST /job-offers/:id/renew`) y eliminar (`DELETE /job-offers/:id`)

- **Renovar:** `expiresAt` = ahora + 14 días (sin pasar del inicio del trabajo) y `renewedAt` = ahora. Solo quien la publicó, si sigue `PUBLISHED` y el trabajo no ha empezado.
- **Eliminar:** borrado lógico. Pasa a `CANCELLED` con `cancelledAt` y el documento se conserva. Solo quien la publicó; se permite aunque el trabajo haya empezado.
- El repositorio solo escribe los campos de control y **solo si la oferta sigue `PUBLISHED`** (`findOneAndUpdate` con `status` en el filtro). Si otra petición la canceló entre la consulta y la escritura, se responde **409**.

---

## 3. Respuesta

`JobOfferMapper.toResponse()` devuelve la oferta sin propiedades privadas:

- Los días van como **`YYYY-MM-DD`** (`schedule.startDate`, `schedule.endDate`, `sessions[].date`), igual que en el body. En Mongo se guardan como `Date` a las 00:00 UTC.
- Las horas son **locales** de `schedule.timezone` (`HH:mm`). Los instantes (`publishedAt`, `expiresAt`, ...) van en ISO UTC.
- Los importes van en **céntimos** (`{ amount: 9000, currency: 'EUR' }` = 90,00 €). El cliente los formatea.
- Cada puesto lleva su `id`: las postulaciones indicarán a qué puesto se postula cada artista.

---

## 4. Errores

| Situación                                                   | Respuesta                                  | Código                                   |
| :---------------------------------------------------------- | :----------------------------------------- | :--------------------------------------- |
| Body o query con formato inválido                           | **400** (`ValidationPipe`)                 | —                                        |
| Horario inválido (solapes, 3 meses, ya empezado, ...)       | **400** `JOB-INVALID_SCHEDULE`             | `JOBS-DOM-ENT-JOB_SCHE-0XX`              |
| Puestos o beneficios incoherentes                           | **400** `JOB-INVALID_POSITIONS` / `JOB-INVALID_BENEFITS` | `JOBS-DOM-ENT-JOB_POSI-0XX` / `JOB_BENE` / `COST` |
| El perfil activo no existe                                  | **404** `USER-*_PROFILE_NOT_FOUND`         | `JOBS-DOM-ENT-PUBL-001` / `002`          |
| Oferta inexistente, con id mal formado o que no puede ver   | **404** `JOB-NOT_FOUND`                    | `JOBS-APP-USE-*-001`                     |
| Renovar o eliminar una oferta ajena                         | **403** `JOB-NOT_OWNER`                    | `JOBS-DOM-ENT-JOB_OFFE-001` / `004`      |
| Renovar o eliminar una oferta cancelada                     | **409** `JOB-ALREADY_CANCELLED`            | `JOBS-DOM-ENT-JOB_OFFE-002` / `005`, `JOBS-APP-USE-*-002` |
| Renovar cuando el trabajo ya ha empezado                    | **409** `JOB-ALREADY_STARTED`              | `JOBS-DOM-ENT-JOB_OFFE-003`              |

El detalle de cada código de dominio está en la tabla «Dominio» del [Diagrama ER](../architecture/entity-relationship-diagram.md).

> Un id de la URL con formato inválido (`/job-offers/abc`) no llega a Mongo: el repositorio lo trata como inexistente (`isObjectIdOrHexString`) y se responde **404** en lugar del `CastError` (500).

---

## 5. 🔒 Defensa en profundidad

Además de que la entidad no tenga métodos de edición, el schema `JobOffers` (`src/jobs/infrastructure/persistence/schemas/job-offer.schema.ts`):

- Marca los campos de contenido con `immutable: true`.
- Rechaza en `save()`, `updateOne`, `updateMany` y `findOneAndUpdate` cualquier cambio fuera de `JOB_OFFER_MUTABLE_FIELDS` (`status`, `expiresAt`, `renewedAt`, `cancelledAt`, `updatedAt`), también en paths anidados.
- Bloquea `deleteOne`, `deleteMany`, `findOneAndDelete`, `replaceOne` y `findOneAndReplace`.

> //! Por eso los datos de prueba solo se pueden borrar con el driver nativo (`mongoose.connection.db.collection('job_offers')`), nunca con el modelo.

---

## 6. Pendiente

- //TODO: Postulaciones (`job_applications`): quienes se postularon verán por id la oferta aunque esté caducada o cancelada.
- //TODO: Decidir si las ofertas renovadas suben en el listado (hoy se ordena por `publishedAt`).
- //TODO: Normalizar la ciudad al guardarla si la collation no basta (ej. «Valencia» / «València»).
- //TODO: Decidir si el listado público debe verse sin iniciar sesión (`@PublicJwt()`).

> Para no rellenar cada vez los mismos datos, un perfil puede guardar plantillas y precargar con ellas el formulario (ver [Plantillas de Ofertas](./job-templates.md)).

---

**Main menu:** [README.md](../../README.md) || **Previous:** [Perfiles de Usuario](./user-profiles.md) || **Next:** [Plantillas de Ofertas](./job-templates.md)
