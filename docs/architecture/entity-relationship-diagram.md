# 🗄️ Diagramas Entidad-Relación (Subesquemas Embebidos)

## 1. Users

```mermaid
erDiagram
    USERS ||--o| PERSONAL_PROFILE : "Un usuario puede tener ningúna o una cuenta - (0..1)"
    USERS ||--o{ BUSINESS_PROFILES : "Un usuario puede tener más de una cuenta de empresa - (0..N)"

%%     USERS ||--o| PHONE : "Número de teléfono del propietario de la cuenta - (0..1)"
%%     BUSINESS_PROFILES ||--|| PHONE : "Número de teléfono de la empresa - (1..1)"

%%     PERSONAL_PROFILE ||--o| MEDIA_FILE : "Avatar opcional del usuario - (0..1)"
%%     BUSINESS_PROFILES ||--o| MEDIA_FILE : "Avatar o logotipo de la empresa - (0..1)"

%%     PERSONAL_PROFILE ||--|| ADDRESS : "Datos de dirección del usuario - (1..1)"
%%     BUSINESS_PROFILES ||--|| ADDRESS : "Datos de dirección del usuario - (1..1)"

    USERS {
        ObjectId _id PK
        string uid UK "UID único del proveedor de Auth"
        string name "Nombre del usuario"
        string lastName "Apellido del usuario"

        string email UK "Correo electrónico del usuario"
        Phone phone UK "Teléfono del usuario (opcional, único por cca2 + code + number)"

        ProfileTypeEnum activeProfileType "PERSONAL | BUSINESS"
        ObjectId activeBusinessProfileId "Empresa activa (_id de businessProfiles; null = la primera)"

        PersonalProfile personalProfile "Información de la cuenta personal"
        Array~BusinessProfile~ businessProfiles "Información de las distintas cuentas de empresas"

        SystemRoleEnum role "USER | ADMINISTRATOR"
        UserStatus status "ACTIVE | INACTIVE"

        Date createdAt
        Date updatedAt
    }

    PERSONAL_PROFILE {
        string alias UK "Nombre artístico (opcional, único sin distinguir mayúsculas)"
        string headline "Titular profesional"
        string biography "Biografía del artista"
        MediaFile avatar "Foto de perfil (solo imagen, máx. 10 MB)"

        Address address "Dirección de residencia"

        boolean availableToTravel "Disponible para viajar"
        boolean ownTransportation "Posee transporte propio"

        Array~SpecialtyEnum~ specialties "DANCER | CHOREOGRAPHER | INSTRUCTOR | GOGO"
        Array~DanceStyleEnum~ danceStyles "HEELS | URBAN | SALSA | BACHATA | ..."

        Date createdAt
        Date updatedAt
    }

    BUSINESS_PROFILES {
        ObjectId _id PK

        string name "Nombre comercial de la empresa"
        string description "Descripción de la empresa"
        BusinessTypeEnum type "ACADEMY | DANCE_COMPANY | NIGHTCLUB | ..."
        MediaFile avatar "Logotipo o foto de perfil"
        string taxId "Número de identificación fiscal de la empresa"

        string email UK "Correo electrónico de la empresa"
        Phone phone UK "Teléfono de la empresa (único por cca2 + code + number)"

        Address address "Dirección de dirección de la empresa"

        boolean availableToTravel "Disponible para viajar"
        boolean ownTransportation "Posee transporte propio"

        Array~DanceStyleEnum~ offeredStyles "Estilos que ofrece o contrata"

        Date createdAt
        Date updatedAt
    }

    PHONE {
        string cca2 "Código ISO alfa-2 (2 chars, ej. ES)"
        string code "Prefijo telefónico: + y 1..4 dígitos (ej. +34)"
        string number "Número local: 7..15 dígitos"
    }

    ADDRESS {
        string country "Código ISO alfa-2 del país (ej. ES)"
        string city "Ciudad de residencia"
        string postalCode "Código postal de residencia"
        string street "Dirección de residencia"
    }

    MEDIA_FILE {
        ObjectId _id PK
        string url "URL pública del CDN"
        string key "Clave de almacenamiento en bucket"
        string thumbnailUrl "URL de la miniatura"
        string originalName "Nombre original del archivo"
        string extension "webp | png | jpg | ..."
        string mimeType "image/webp | image/png | image/jpeg"
        number size "Tamaño en bytes"
        number duration "Duración del archivo"

        Date createdAt
        Date updatedAt
    }
```

---

## 2. Job Offers

Colección propia (`job_offers`), no embebida en `users`: las ofertas se buscan y listan por sí mismas (ciudad, fechas, especialidad...), y un usuario puede publicar muchas.

> Schemas en `src/jobs/infrastructure/persistence/schemas/` (`JobOffers`, `Publisher`, `JobSchedule`, `JobSession`, `JobPosition`, `JobBenefits`, `MealsAllowance`, `Costume`) y `MoneySchema` en `@common/infrastructure/persistence/schemas`. Dominio en `src/jobs/domain/` (ver «Dominio» más abajo) y aplicación en `src/jobs/application/` (ver «Aplicación»). Endpoints, respuestas y errores HTTP en la [Guía de Ofertas de Empleo](../guides/job-offers.md).

```mermaid
erDiagram
    USERS ||--o{ JOB_OFFERS : "Un usuario publica 0..N ofertas con su perfil activo (personal o empresa)"
    JOB_OFFERS ||--|| PUBLISHER : "Quién publica (1..1)"
    JOB_OFFERS ||--|| ADDRESS : "Dónde se trabaja (1..1)"
    JOB_OFFERS ||--|| JOB_SCHEDULE : "Fechas y horarios (1..1)"
    JOB_SCHEDULE ||--|{ JOB_SESSIONS : "Un día de trabajo con su horario (1..N)"
    JOB_OFFERS ||--|{ JOB_POSITIONS : "Perfiles que se buscan (1..N)"
    JOB_OFFERS ||--|| JOB_BENEFITS : "Gasolina, alojamiento, dietas y vestuario (1..1)"
    JOB_BENEFITS ||--o| MEALS_ALLOWANCE : "Dietas en dinero, por día o en total (0..1)"
    JOB_BENEFITS ||--|| COSTUME : "Quién aporta el vestuario (1..1)"

    JOB_OFFERS {
        ObjectId _id PK
        Publisher publisher "userId + perfil con el que se publica"
        string title "Título de la oferta (máx. 100)"
        string description "Descripción del trabajo (máx. 1000)"
        string requirements "Requisitos (opcional, máx. 1000)"

        VenueTypeEnum venueType "NIGHTCLUB | CLUB | BAR | HOOKAH_LOUNGE | ..."
        string venueName "Nombre del local (opcional, máx. 100)"
        Address address "Dónde se trabaja"

        JobSchedule schedule "Días y horarios"
        Array~JobPosition~ positions "Puestos: especialidad, estilos, cantidad y pago (1..10)"
        JobBenefits benefits "Gasolina, alojamiento, dietas y vestuario"

        JobOfferStatusEnum status "PUBLISHED | CANCELLED"
        Date publishedAt "Cuándo se publicó (= createdAt: se publica al crearla)"
        Date expiresAt "Deja de ser pública: publicación o renovación + 14 días, o el primer día de trabajo"
        Date renewedAt "Última renovación (opcional)"
        Date cancelledAt "Cuándo la eliminó quien la publicó (opcional)"
        Date createdAt
        Date updatedAt
    }

    PUBLISHER {
        ObjectId userId FK "users._id"
        ProfileTypeEnum profileType "PERSONAL | BUSINESS"
        ObjectId businessProfileId FK "users.businessProfiles._id (solo BUSINESS)"
    }

    JOB_SCHEDULE {
        string timezone "IANA (ej. Europe/Madrid)"
        boolean sameHoursEveryDay "Todos los días con el mismo horario"
        Date startDate "Primer día (derivado de sessions, para buscar)"
        Date endDate "Último día (derivado de sessions, para buscar)"
        Array~JobSession~ sessions "Un elemento por día de trabajo (1..92: como máximo 3 meses)"
    }

    JOB_SESSIONS {
        Date date "Día (único dentro de la oferta), guardado a las 00:00 UTC"
        string startTime "HH:mm (ej. 03:00)"
        string endTime "HH:mm; si es menor que startTime, termina al día siguiente"
    }

    JOB_POSITIONS {
        ObjectId _id PK "Id propio: las postulaciones indicarán a qué puesto se postula"
        SpecialtyEnum specialty "DANCER | INSTRUCTOR | CHOREOGRAPHER | GOGO"
        Array~DanceStyleEnum~ danceStyles "TWERK | HEELS | ... (vacío = cualquier estilo)"
        number quantity "Personas que se buscan (>= 1, sin máximo)"
        Money pay "Pago fijo por persona por todo el trabajo"
    }

    JOB_BENEFITS {
        Money maxFuelAllowance "Gasolina: máximo por persona que conduce hasta el trabajo (opcional)"
        boolean accommodation "Ofrece alojamiento"
        MealsEnum meals "NONE | ALLOWANCE (dinero) | PROVIDED (comida)"
        MealsAllowance mealsAllowance "Dietas en dinero (solo ALLOWANCE)"
        Costume costume "Vestuario"
    }

    MEALS_ALLOWANCE {
        Money amount "Importe por persona"
        MealsAllowanceUnitEnum unit "PER_DAY (por día trabajado) | TOTAL (por todo el trabajo)"
    }

    COSTUME {
        boolean provided "true: lo aporta quien publica la oferta"
        string dressCode "Vestuario que debe conseguir cada persona (solo si provided = false, opcional, máx. 150)"
    }

    MONEY {
        number amount "Céntimos, entero > 0 (80 € = 8000; 0,26 €/km = 26)"
        string currency "ISO 4217 (solo EUR en el MVP)"
    }
```

### Enums nuevos

| Enum                    | Valores                                                                                                                                   |
| :---------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `VenueTypeEnum`         | `NIGHTCLUB`, `CLUB`, `BAR`, `HOOKAH_LOUNGE` (tetería), `RESTAURANT`, `HOTEL`, `PRIVATE_EVENT`, `FESTIVAL`, `THEATER`, `ACADEMY`, `OTHER` |
| `JobOfferStatusEnum`    | `PUBLISHED`, `CANCELLED`                                                                                                                  |
| `MealsEnum`             | `NONE`, `ALLOWANCE`, `PROVIDED`                                                                                                           |
| `MealsAllowanceUnitEnum` | `PER_DAY`, `TOTAL`                                                                                                                       |

Además, `SpecialtyEnum` gana `GOGO` (compartido con los perfiles personales).

### Horario: dos formas de indicarlo

Se guarda siempre como una lista de `sessions` (un día con su horario). El cliente puede enviarlo de dos formas:

| `sameHoursEveryDay` | El cliente envía                                | El backend guarda                                                |
| :------------------ | :---------------------------------------------- | :--------------------------------------------------------------- |
| `true`              | `startDate`, `endDate`, `startTime`, `endTime`  | Una sesión por cada día del rango, todas con el mismo horario    |
| `false`             | `sessions: [{ date, startTime, endTime }, ...]` | Las sesiones tal cual (pueden ser días sueltos, no consecutivos) |

`startDate` / `endDate` se derivan siempre de las sesiones, para poder buscar y ordenar ofertas por fecha. `sameHoursEveryDay` se guarda para que el cliente sepa qué formulario mostrar al editar.

### Publicación y caducidad

Las ofertas **se publican al crearlas** (sin borradores). Una oferta publicada aparece en el listado público durante **14 días** (`JOB_OFFER_PUBLICATION_DAYS`), que es el plazo para postularse. Si el trabajo empieza antes, deja de ser pública ese día.

| Fecha                          | Quién la ve                                                       |
| :----------------------------- | :---------------------------------------------------------------- |
| Antes de `expiresAt`           | Todo el mundo (listado público) y se puede postular               |
| Desde `expiresAt`              | Solo quien la publicó y quienes ya se postularon                  |

- `expiresAt` lo calcula el backend al publicar y al renovar; el cliente no lo envía. Sustituye a la antigua fecha límite de candidaturas.
- **No hay estado `EXPIRED` ni tareas programadas:** el listado público filtra `status: PUBLISHED` y `expiresAt > ahora`, así que una oferta caduca sola, sin depender de un proceso que la actualice.
- La duración del **trabajo** (las sesiones) va de 1 día a **3 meses naturales** (`JOB_OFFER_RULES.MAX_SCHEDULE_MONTHS`): el último día debe caer antes de que se cumplan 3 meses desde el primero (01-07 ➔ 30-09 vale; 01-10 no). Evita ofertas infinitas. No tiene relación con la duración de la publicación.

### 🔒 Inmutabilidad: las ofertas no se editan

Una vez creada, **ningún dato de la oferta se puede modificar** (título, pago, horario, beneficios...). Es una garantía para los artistas: si alguien se postula a un trabajo de 100 €, quien publica no puede bajarlo después a 80 € y dejarle sin forma de reclamar. Si quien publica quiere cambiar algo, elimina la oferta y crea otra.

- **No existe endpoint de edición.** `JobOfferEntity` no tiene métodos que cambien el contenido: solo `renew()` y `cancel()`.
- **Solo cambian 4 campos de control:** `status`, `expiresAt`, `renewedAt` y `cancelledAt`. El repositorio tiene métodos específicos para ellos (`$set` de esos campos), nunca un `update` genérico.
- **Defensa en profundidad en el schema:** los campos de contenido llevan `immutable: true`, y unos hooks rechazan cualquier cambio fuera de los campos de control (`JOB_OFFER_MUTABLE_FIELDS`), tanto en `save()` como en `updateOne` / `updateMany` / `findOneAndUpdate`, incluidos los paths anidados (ej. `positions.0.pay.amount`). `immutable` por sí solo no protege los paths anidados.

### Renovar una oferta

`POST /job-offers/:id/renew`: vuelve a dar **14 días** de publicación a la misma oferta, sin duplicarla, así que conserva sus postulaciones y vuelve a salir en el listado.

- Solo quien la publicó, y solo si está `PUBLISHED` y el trabajo **aún no ha empezado** (si no, 409).
- `expiresAt` = hoy + 14 días, sin pasar del primer día de trabajo; `renewedAt` = hoy. **No cambia nada más.**
- Se puede renovar cuantas veces haga falta.

### Eliminar una oferta

`DELETE /job-offers/:id`: la oferta **no se borra de la base de datos**, pasa a `CANCELLED` (`cancelledAt` = ahora).

- Desaparece del listado público y no admite nuevas postulaciones ni renovaciones.
- Quienes ya se postularon **la siguen viendo, marcada como cancelada y con todos sus datos originales**: si se borrara de verdad, el artista perdería la prueba de lo que se le ofreció.
- Solo quien la publicó puede eliminarla.
- El schema bloquea `deleteOne`, `deleteMany`, `findOneAndDelete`, `replaceOne` y `findOneAndReplace`: con Mongoose no se puede borrar ni reemplazar una oferta.

### 🧩 Dominio (`src/jobs/domain/`)

| Elemento | Responsabilidad |
| :------- | :-------------- |
| `JobOfferEntity` | Raíz del agregado. `create(body, publisher, now)` valida todo y calcula `expiresAt`. Solo muta con `renew()` y `cancel()`; `isPublic(now)`, `hasStarted(now)` e `isPublishedBy(userId)` |
| `PublisherEntity` | `fromActiveProfile(user)`: el publicador sale del perfil activo (404 si no existe) |
| `JobScheduleEntity` / `JobSessionEntity` | Expande el rango en sesiones, las ordena y deriva `startDate` / `endDate`. `startsAt` = inicio de la primera sesión en su zona horaria |
| `JobPositionEntity` | `quantity` entero >= 1, estilos sin repetir, `pay` en `MoneyEntity` |
| `JobBenefitsEntity`, `MealsAllowanceEntity`, `CostumeEntity` | Coherencia de dietas y vestuario; `MealsAllowanceEntity.totalFor(days)` |
| `MoneyEntity` (`@common/domain/entities`) | Objeto de valor: céntimos enteros > 0, `EUR` por defecto |
| `@jobs/domain/helpers` | Días de calendario (`YYYY-MM-DD`) y horas locales en zonas IANA con `Intl`, teniendo en cuenta el horario de verano |
| `JOB_OFFERS_REPOSITORY` | Puerto: `create`, `findById`, `findPublic`, `findByPublisher`, `renew`, `cancel`, `exists`. **Sin `update` genérico** |

- **Horas locales:** las sesiones se guardan en la hora local de la oferta (`timezone`). Para comparar con «ahora» (empezado, caducidad) se convierten a UTC: `23:30` del 12-12 en `Europe/Madrid` ➔ `22:30Z`.
- **Sesiones solapadas:** una sesión que cruza la medianoche no puede terminar después de que empiece la del día siguiente.
- **Ya empezado:** el trabajo empieza en `schedule.startsAt`. No se publica una oferta cuyo trabajo ya ha empezado, ni se renueva.
- **Cancelar** se permite aunque el trabajo haya empezado (solo exige ser quien la publicó y que no esté ya cancelada).

| Situación | Respuesta | Código |
| :-------- | :-------- | :----- |
| Zona horaria no IANA | **400** `JOB-INVALID_SCHEDULE` | `JOBS-DOM-ENT-JOB_SCHE-003` |
| Fecha inexistente o `endDate < startDate` | **400** `JOB-INVALID_SCHEDULE` | `JOBS-DOM-ENT-JOB_SCHE-001` / `002` |
| Sin sesiones, hora mal formada o `startTime == endTime` | **400** `JOB-INVALID_SCHEDULE` | `JOBS-DOM-ENT-JOB_SCHE-004` / `005` |
| Día repetido o sesiones solapadas | **400** `JOB-INVALID_SCHEDULE` | `JOBS-DOM-ENT-JOB_SCHE-006` / `007` |
| El trabajo ya ha empezado al publicar | **400** `JOB-INVALID_SCHEDULE` | `JOBS-DOM-ENT-JOB_SCHE-008` |
| El trabajo dura 3 meses o más (rango / días sueltos) | **400** `JOB-INVALID_SCHEDULE` | `JOBS-DOM-ENT-JOB_SCHE-009` / `011` |
| Más de 92 sesiones (se rechaza antes de recorrerlas) | **400** `JOB-INVALID_SCHEDULE` | `JOBS-DOM-ENT-JOB_SCHE-010` |
| Menos de 1 o más de 10 puestos | **400** `JOB-INVALID_POSITIONS` | `JOBS-DOM-ENT-JOB_OFFE-006` |
| `quantity` no entero o < 1; estilo repetido | **400** `JOB-INVALID_POSITIONS` | `JOBS-DOM-ENT-JOB_POSI-001` / `002` |
| Importe no entero o <= 0 | **400** `BAD_REQUEST` | `COMM-DOM-ENT-MONE-001` |
| `mealsAllowance` sin `ALLOWANCE` (o al revés); dress code con vestuario aportado | **400** `JOB-INVALID_BENEFITS` | `JOBS-DOM-ENT-JOB_BENE-001` / `JOBS-DOM-ENT-COST-001` |
| Perfil activo inexistente al publicar | **404** `USER-PERSONAL_PROFILE_NOT_FOUND` / `USER-BUSINESS_PROFILE_NOT_FOUND` | `JOBS-DOM-ENT-PUBL-001` / `002` |
| Renovar o eliminar una oferta ajena | **403** `JOB-NOT_OWNER` | `JOBS-DOM-ENT-JOB_OFFE-001` / `004` |
| Renovar o eliminar una oferta cancelada | **409** `JOB-ALREADY_CANCELLED` | `JOBS-DOM-ENT-JOB_OFFE-002` / `005` |
| Renovar cuando el trabajo ya ha empezado | **409** `JOB-ALREADY_STARTED` | `JOBS-DOM-ENT-JOB_OFFE-003` |

> El DTO ataja con un **400** los errores de formato antes de llegar a la entidad; la entidad los vuelve a comprobar como invariantes.

### ⚙️ Aplicación (`src/jobs/application/`)

**DTOs:** `CreateJobOfferDto` (body de `POST /job-offers`) con sus anidados `CreateJobScheduleDto`, `CreateJobSessionDto`, `CreateJobPositionDto`, `CreateJobBenefitsDto`, `CreateMealsAllowanceDto` y `CreateCostumeDto`; `CreateMoneyDto` y `PaginationDto` en `@common/application/dtos`; `FindPublicJobOffersDto` (query de `GET /job-offers`).

- **Campos que dependen de otro:** `@IsRequiredWhen()` + `@IsAbsentWhen()` (`@common/application/decorators`). Con `sameHoursEveryDay: true`, el rango y las horas son obligatorios y `sessions` está prohibido; con `false`, al revés. Igual con `mealsAllowance` (solo con `meals: ALLOWANCE`) y `costume.dressCode` (prohibido con `provided: true`).
- **Límites:** `positions` de 1 a `MAX_POSITIONS`, `sessions` de 1 a `MAX_SESSIONS`, importes `@IsInt()` y `@Min(1)`, fechas `YYYY-MM-DD` que existan (`@IsISO8601({ strict: true })`), horas `HH:mm`, zona horaria IANA (`@IsTimeZone()`).
- **Paginación:** `page` >= 1 (por defecto 1) y `limit` de 1 a 50 (por defecto 20), constantes en `PAGINATION`. Llegan como texto en la query y `@Type(() => Number)` los convierte.

| Caso de uso | Qué hace | Errores |
| :---------- | :------- | :------ |
| `CreateJobOfferUseCase` | Publicador desde el perfil activo ➔ `JobOfferEntity.create()` ➔ `create` | 400 reglas; 404 perfil activo |
| `FindJobOfferUseCase` | Por id, solo si `isVisibleTo(user)`: pública, o propia aunque esté caducada o cancelada | 404 (también si no puede verla: no revela que existe) |
| `FindPublicJobOffersUseCase` | `PUBLISHED` y `expiresAt > ahora`, con filtros (`city`, `specialty`, `danceStyle`, `venueType`, `from`, `to`) y página | — |
| `FindMyJobOffersUseCase` | Las del usuario con cualquiera de sus perfiles, incluidas caducadas y canceladas | — |
| `RenewJobOfferUseCase` | `findById` ➔ `renew()` ➔ `renew` | 404; 403; 409 cancelada o empezada |
| `CancelJobOfferUseCase` | `findById` ➔ `cancel()` ➔ `cancel` | 404; 403; 409 ya cancelada |

- Cada flujo tiene un solo caso de uso, así que el controlador los llamará directamente, sin servicios intermedios.
- `renew` y `cancel` del repositorio solo escriben si la oferta sigue `PUBLISHED`. Si otra petición la canceló entre la consulta y la escritura, devuelven `null` y el caso de uso responde **409** `JOB-ALREADY_CANCELLED` (`JOBS-APP-USE-RENE_JOB_OFFE-002` / `JOBS-APP-USE-CANC_JOB_OFFE-002`).
- //TODO: Quienes se postularon también verán por id las ofertas caducadas o canceladas cuando existan las postulaciones.

### Reglas de integridad

| Bloque         | Regla                                                                                                                                  |
| :------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| Body           | `publisher`, `status`, `publishedAt`, `expiresAt`, `renewedAt`, `cancelledAt`, `createdAt` y `updatedAt` **no se envían**              |
| `schedule`     | Con `sameHoursEveryDay: true` solo rango + horas; con `false` solo `sessions`. Nunca ambos                                             |
| `schedule`     | Zona horaria IANA, fechas `YYYY-MM-DD`, horas `HH:mm`, `endDate >= startDate`, un día por sesión, `startTime != endTime`, sin solapes, que no haya empezado. **Duración máxima: 3 meses naturales** del primer al último día (máx. 92 sesiones) |
| `positions`    | De 1 a 10 puestos; `quantity` entero >= 1 (sin máximo); `danceStyles` sin repetir (vacío = cualquier estilo)                          |
| `Money`        | `amount` en céntimos, entero y > 0 (no hay ofertas gratuitas); `currency` solo `EUR`                                                   |
| `benefits`     | `mealsAllowance` (`amount` + `unit`) obligatorio con `meals: ALLOWANCE` y `null` en otro caso; `maxFuelAllowance` es `null` o > 0     |
| `benefits`     | `costume.dressCode` es `null` si `provided: true`; opcional si `provided: false`                                                       |
| Publicación    | `expiresAt` = publicación (o renovación) + 14 días, o el primer día de trabajo si llega antes                                         |
| Contenido      | **Inmutable** una vez creada: solo cambian `status`, `expiresAt`, `renewedAt` y `cancelledAt`                                          |

### Ejemplos

Los tres son el body de `POST /job-offers` (el publicador sale del perfil activo de quien lo envía):

| Caso                        | Publica                      | Horario                             | Puestos                                   | Beneficios                                          |
| :-------------------------- | :--------------------------- | :---------------------------------- | :---------------------------------------- | :-------------------------------------------------- |
| 1. Tetería en Madrid        | Empresa (la tetería)         | 1 noche, cruza la medianoche        | 1 gogó, cualquier estilo, 90 €            | Vestuario aportado; nada más                        |
| 2. Gogós en Soria           | Perfil personal (otra gogó)  | 3 noches, mismo horario             | 1 gogó de twerk, 240 €                    | Alojamiento, dietas de 30 € en total, dress code    |
| 3. Festival en Valencia     | Empresa (el festival)        | 4 días sueltos, horarios distintos  | 2 bailarinas + 1 coreógrafa + 1 instructora | Gasolina hasta 60 €, alojamiento, dietas de 15 €/día, vestuario |

<details>
<summary>Caso 1 · Tetería en Madrid (1 noche, cruza la medianoche)</summary>

```json
{
  "title": "Gogó para noche de sábado en tetería",
  "description": "Animación en la zona central del local durante la sesión del DJ residente.",
  "requirements": null,
  "venueType": "HOOKAH_LOUNGE",
  "venueName": "Tetería Al-Ándalus",
  "address": {
    "country": "ES",
    "city": "Madrid",
    "postalCode": "28013",
    "street": "Calle de la Montera 10"
  },
  "schedule": {
    "timezone": "Europe/Madrid",
    "sameHoursEveryDay": true,
    "startDate": "2026-12-12",
    "endDate": "2026-12-12",
    "startTime": "23:30",
    "endTime": "02:30"
  },
  "positions": [
    {
      "specialty": "GOGO",
      "danceStyles": [],
      "quantity": 1,
      "pay": {
        "amount": 9000,
        "currency": "EUR"
      }
    }
  ],
  "benefits": {
    "maxFuelAllowance": null,
    "accommodation": false,
    "meals": "NONE",
    "mealsAllowance": null,
    "costume": {
      "provided": true,
      "dressCode": null
    }
  }
}
```

</details>

<details>
<summary>Caso 2 · Gogós en Soria (3 noches con el mismo horario)</summary>

```json
{
  "title": "Busco 1 gogó de twerk para fin de semana en Soria",
  "description": "Me han contratado para un fin de semana en Soria y necesito una compañera. Salimos juntas desde Madrid.",
  "requirements": "Experiencia previa como gogó en discoteca.",
  "venueType": "NIGHTCLUB",
  "venueName": "Sala Numancia",
  "address": {
    "country": "ES",
    "city": "Soria",
    "postalCode": "42001",
    "street": "Calle Collado 5"
  },
  "schedule": {
    "timezone": "Europe/Madrid",
    "sameHoursEveryDay": true,
    "startDate": "2026-12-04",
    "endDate": "2026-12-06",
    "startTime": "03:00",
    "endTime": "05:00"
  },
  "positions": [
    {
      "specialty": "GOGO",
      "danceStyles": [
        "TWERK"
      ],
      "quantity": 1,
      "pay": {
        "amount": 24000,
        "currency": "EUR"
      }
    }
  ],
  "benefits": {
    "maxFuelAllowance": null,
    "accommodation": true,
    "meals": "ALLOWANCE",
    "mealsAllowance": {
      "amount": {
        "amount": 3000,
        "currency": "EUR"
      },
      "unit": "TOTAL"
    },
    "costume": {
      "provided": false,
      "dressCode": "Conjunto negro de dos piezas y tacones"
    }
  }
}
```

</details>

<details>
<summary>Caso 3 · Festival en Valencia (días sueltos con horarios distintos)</summary>

```json
{
  "title": "Equipo de baile para festival urbano en Valencia",
  "description": "Buscamos bailarinas, una coreógrafa y una instructora para los pases del escenario principal y los talleres del festival.",
  "requirements": "Disponibilidad para un ensayo previo el viernes por la mañana.",
  "venueType": "FESTIVAL",
  "venueName": "Valencia Urban Fest",
  "address": {
    "country": "ES",
    "city": "Valencia",
    "postalCode": "46013",
    "street": "Av. del Professor López Piñero 7"
  },
  "schedule": {
    "timezone": "Europe/Madrid",
    "sameHoursEveryDay": false,
    "sessions": [
      {
        "date": "2026-12-18",
        "startTime": "10:00",
        "endTime": "14:00"
      },
      {
        "date": "2026-12-19",
        "startTime": "18:00",
        "endTime": "23:30"
      },
      {
        "date": "2026-12-20",
        "startTime": "22:00",
        "endTime": "01:00"
      },
      {
        "date": "2026-12-27",
        "startTime": "17:00",
        "endTime": "20:00"
      }
    ]
  },
  "positions": [
    {
      "specialty": "DANCER",
      "danceStyles": [
        "HEELS",
        "URBAN"
      ],
      "quantity": 2,
      "pay": {
        "amount": 30000,
        "currency": "EUR"
      }
    },
    {
      "specialty": "CHOREOGRAPHER",
      "danceStyles": [
        "URBAN",
        "HIP_HOP"
      ],
      "quantity": 1,
      "pay": {
        "amount": 50000,
        "currency": "EUR"
      }
    },
    {
      "specialty": "INSTRUCTOR",
      "danceStyles": [
        "SALSA",
        "BACHATA"
      ],
      "quantity": 1,
      "pay": {
        "amount": 25000,
        "currency": "EUR"
      }
    }
  ],
  "benefits": {
    "maxFuelAllowance": {
      "amount": 6000,
      "currency": "EUR"
    },
    "accommodation": true,
    "meals": "ALLOWANCE",
    "mealsAllowance": {
      "amount": {
        "amount": 1500,
        "currency": "EUR"
      },
      "unit": "PER_DAY"
    },
    "costume": {
      "provided": true,
      "dressCode": null
    }
  }
}
```

</details>

### Decisiones de diseño

- **Publicador = perfil activo:** el body no lo incluye. Al crear la oferta se toma de `activeProfileType` / `activeBusinessProfileId` del usuario autenticado, así que no se puede publicar en nombre de una empresa ajena. **Cualquier perfil puede publicar**: un perfil personal que consigue un trabajo fuera de la app puede buscar al resto del equipo.
- **Dirección propia de la oferta:** reutiliza `AddressSchema`. El trabajo puede estar lejos de la dirección del publicador.
- **Pago fijo por persona y por puesto:** cada puesto indica cuánto cobra cada persona por todo el trabajo, sin unidades (ni por hora ni por sesión). Una misma oferta puede pedir perfiles distintos con pagos distintos.
- **Gasolina = máximo por conductor:** solo cobran la gasolina las personas que conducen hasta el trabajo, así que `maxFuelAllowance` indica cuánto se paga como máximo a cada una. Es la única opción de desplazamiento del MVP.
- **Dietas por día o en total:** `mealsAllowance.unit` indica si el importe es por cada día trabajado (`PER_DAY`) o por todo el trabajo (`TOTAL`), siempre por persona.
- **Vestuario:** `costume.provided` indica si lo aporta quien publica. Si no, `costume.dressCode` describe el vestuario que debe conseguir cada persona (opcional: puede no haber ninguno específico).
- **Importes en céntimos (enteros):** evita los errores de redondeo de los decimales en JavaScript.
- **`venueType` separado de `BusinessTypeEnum`:** el lugar del trabajo no tiene por qué coincidir con el tipo de empresa que publica (ej. una agencia que contrata para una discoteca).
- **Reutiliza los enums de `users`** (`SpecialtyEnum`, `DanceStyleEnum`) para que las ofertas se puedan cruzar con los perfiles de los artistas.
- **Ofertas inmutables:** se priorizan los artistas. Solo se renuevan o se eliminan; para cambiar algo, se elimina y se crea otra.
- **Eliminar = cancelar:** la oferta se conserva como `CANCELLED` para que quienes se postularon mantengan la prueba de lo ofrecido.
- **Sin borradores:** se publica al crearla (`status: PUBLISHED`).
- **Caducidad calculada, no almacenada como estado:** `expiresAt` se fija al publicar y el listado filtra por fecha, sin estado `EXPIRED`.
- **Fuera del MVP:** otras opciones de transporte (vehículo propio, pago por conducir, billete), la ubicación requerida de los candidatos y las candidaturas (`job_applications`, que irán en su propia colección).

---

## 3. Job Templates

Plantillas de ofertas: datos que un perfil reutiliza para **precargar el formulario** de una oferta nueva (ej. una discoteca que busca gogós cada semana). La oferta se sigue creando con `POST /job-offers`, así que mantiene todas sus reglas: validación, inmutabilidad y caducidad.

> Módulo propio (`src/job-templates`, alias `@job-templates`), colección `job_templates`. Schemas en `src/job-templates/infrastructure/persistence/schemas/` (`JobTemplates`, `TemplateOwner`, `TemplateSchedule`, `TemplatePosition`, `TemplateBenefits`, `TemplateMealsAllowance`, `TemplateCostume`). Dominio en `src/job-templates/domain/` (ver «Dominio» más abajo) y aplicación en `src/job-templates/application/` (ver «Aplicación»). Endpoints, respuestas y errores HTTP en la [Guía de Plantillas de Ofertas](../guides/job-templates.md).

```mermaid
erDiagram
    USERS ||--o{ JOB_TEMPLATES : "Cada perfil (personal o cada empresa) tiene sus plantillas (0..20)"
    JOB_TEMPLATES ||--|| TEMPLATE_OWNER : "Perfil dueño (1..1)"
    JOB_TEMPLATES ||--o| ADDRESS : "Dónde se trabaja (0..1)"
    JOB_TEMPLATES ||--o| TEMPLATE_SCHEDULE : "Horario habitual, sin fechas (0..1)"
    JOB_TEMPLATES ||--o{ TEMPLATE_POSITIONS : "Puestos (0..10)"
    JOB_TEMPLATES ||--o| TEMPLATE_BENEFITS : "Beneficios (0..1)"
    TEMPLATE_BENEFITS ||--o| TEMPLATE_MEALS_ALLOWANCE : "Dietas en dinero (0..1)"
    TEMPLATE_BENEFITS ||--|| TEMPLATE_COSTUME : "Vestuario (1..1)"

    JOB_TEMPLATES {
        ObjectId _id PK
        TemplateOwner owner "userId + perfil dueño (inmutable)"
        number slot UK "Hueco 0..19 en su perfil (único por perfil, inmutable): límite estricto de 20"
        string name UK "Nombre interno (máx. 100), único por perfil sin distinguir mayúsculas ni tildes"

        string title "Opcional (máx. 100)"
        string description "Opcional (máx. 1000)"
        string requirements "Opcional (máx. 1000)"
        VenueTypeEnum venueType "Opcional"
        string venueName "Opcional (máx. 100)"
        Address address "Opcional, completa"

        TemplateSchedule schedule "Opcional: zona horaria y horas, sin fechas"
        Array~TemplatePosition~ positions "0..10, cada puesto completo"
        TemplateBenefits benefits "Opcional, completos"

        Date createdAt
        Date updatedAt
    }

    TEMPLATE_OWNER {
        ObjectId userId FK "users._id"
        ProfileTypeEnum profileType "PERSONAL | BUSINESS"
        ObjectId businessProfileId FK "users.businessProfiles._id (solo BUSINESS)"
    }

    TEMPLATE_SCHEDULE {
        string timezone "IANA (ej. Europe/Madrid)"
        string startTime "HH:mm (opcional, junto a endTime)"
        string endTime "HH:mm; si es menor que startTime, termina al día siguiente"
    }

    TEMPLATE_POSITIONS {
        SpecialtyEnum specialty "DANCER | INSTRUCTOR | CHOREOGRAPHER | GOGO"
        Array~DanceStyleEnum~ danceStyles "Vacío = cualquier estilo"
        number quantity "Entero >= 1"
        Money pay "Céntimos, > 0"
    }

    TEMPLATE_BENEFITS {
        Money maxFuelAllowance "Opcional"
        boolean accommodation
        MealsEnum meals "NONE | ALLOWANCE | PROVIDED"
        TemplateMealsAllowance mealsAllowance "Solo ALLOWANCE"
        TemplateCostume costume "provided + dressCode"
    }
```

### Reglas

| Regla | Detalle |
| :---- | :------ |
| **Visibilidad por perfil** | Cada plantilla pertenece a un perfil concreto (`owner` = perfil activo al crearla). Solo la ve, edita o borra ese perfil: el perfil personal no ve las de sus empresas, ni una empresa las de otra, aunque sean del mismo usuario. Otro perfil recibe **404**, como si no existiera |
| **A medias** | Solo `name` es obligatorio. Lo que se informe debe ser válido: un puesto, la dirección o los beneficios van **completos** y con las mismas reglas que en una oferta (reutiliza `JobPositionEntity`, `JobBenefitsEntity`, `MoneyEntity` y sus DTOs) |
| **Sin fechas** | `schedule` guarda la zona horaria y, opcionalmente, `startTime` + `endTime` (los dos o ninguno, distintos). Las fechas se eligen al publicar |
| **Editable** | `PATCH` parcial: omitido = sin cambios, `null` = se borra (salvo `name`). `owner` no cambia nunca |
| **Borrado físico** | Una plantilla no es pública ni tiene postulaciones: `DELETE` la borra de verdad |
| **Nombre único por perfil** | Sin distinguir mayúsculas ni tildes (collation `es`, strength 1). Se consulta antes de guardar (**409**); el índice único es la última defensa |
| **Límite** | Máximo `JOB_TEMPLATE_RULES.MAX_TEMPLATES_PER_PROFILE` (20) por perfil (**409** al superarlo). Estricto también con altas simultáneas: cada plantilla ocupa un hueco (`slot` 0..19) con índice único por perfil |

### 🧩 Dominio (`src/job-templates/domain/`)

| Elemento | Responsabilidad |
| :------- | :-------------- |
| `JobTemplateEntity` | Raíz del agregado. `create(body, owner, ownerTemplates, now)` y `fromJobOffer(offer, name, owner, ownerTemplates, now)` comprueban el límite y validan lo informado. `update(changes, now)` edita en parcial; `isOwnedBy(owner)` |
| `TemplateOwnerEntity` | `fromActiveProfile(user)` reutiliza `PublisherEntity.fromActiveProfile` (404 si el perfil activo no existe). `isSameProfile(other)` compara usuario, tipo y empresa; sirve también con el publicador de una oferta |
| `TemplateScheduleEntity` | Zona horaria IANA y horas opcionales (juntas, `HH:mm`, distintas). `fromJobSchedule(schedule)` copia la zona y, solo con `sameHoursEveryDay`, las horas |
| Reutilizado de `jobs` | `JobPositionEntity`, `JobBenefitsEntity` (con `MealsAllowanceEntity` y `CostumeEntity`), `JOB_OFFER_RULES.MAX_POSITIONS`, `isTimeZone` / `isLocalTime` y `JobErrors` para puestos y ofertas |
| `JobTemplateErrors` | Catálogo `TEMPLATE-*` (`src/job-templates/domain/exceptions/`) |
| `JOB_TEMPLATES_REPOSITORY` | Puerto: `findById`, `findByOwner`, `countByOwner`, `findByName` (collation del índice único), `create` (`null` si no quedan huecos), `update` (`$set` del contenido, nunca `owner` ni `slot`), `delete` (físico), `exists` |

- **Límite en la entidad:** el caso de uso cuenta las plantillas del perfil (`countByOwner`) y se lo pasa a `create` / `fromJobOffer`, que lanzan el 409.
- **Edición atómica:** `update()` valida todos los cambios antes de aplicar ninguno, así que un campo inválido no deja la plantilla a medio cambiar.
- **Puestos sin id:** al copiar una oferta, los puestos pierden su id; cada oferta creada desde la plantilla genera los suyos.

| Situación | Respuesta | Código |
| :-------- | :-------- | :----- |
| Perfil activo inexistente | **404** `USER-PERSONAL_PROFILE_NOT_FOUND` / `USER-BUSINESS_PROFILE_NOT_FOUND` | `JOBS-DOM-ENT-PUBL-001` / `002` |
| El perfil ya tiene 20 plantillas (crear / desde oferta) | **409** `TEMPLATE-LIMIT_REACHED` | `JOB_TEMP-DOM-ENT-JOB_TEMP-001` / `008` |
| Nombre vacío (crear / editar / desde oferta) | **400** `TEMPLATE-INVALID_NAME` | `JOB_TEMP-DOM-ENT-JOB_TEMP-002` / `004` / `009` |
| Edición sin ningún campo | **400** `TEMPLATE-NOTHING_TO_UPDATE` | `JOB_TEMP-DOM-ENT-JOB_TEMP-003` |
| Más de 10 puestos (editar / crear) | **400** `JOB-INVALID_POSITIONS` | `JOB_TEMP-DOM-ENT-JOB_TEMP-005` / `006` |
| La oferta no la publicó ese mismo perfil | **404** `JOB-NOT_FOUND` | `JOB_TEMP-DOM-ENT-JOB_TEMP-007` |
| Zona horaria no IANA | **400** `TEMPLATE-INVALID_SCHEDULE` | `JOB_TEMP-DOM-ENT-TEMP_SCHE-001` |
| Solo una de las dos horas | **400** `TEMPLATE-INVALID_SCHEDULE` | `JOB_TEMP-DOM-ENT-TEMP_SCHE-002` |
| Hora mal formada o `startTime == endTime` | **400** `TEMPLATE-INVALID_SCHEDULE` | `JOB_TEMP-DOM-ENT-TEMP_SCHE-003` |
| Puesto, importe o beneficios inválidos | **400** (reglas de `jobs`) | `JOBS-DOM-ENT-JOB_POSI-*`, `COMM-DOM-ENT-MONE-001`, `JOBS-DOM-ENT-JOB_BENE-001`, `JOBS-DOM-ENT-COST-001` |

### ⚙️ Aplicación (`src/job-templates/application/`)

**DTOs:** `JobTemplateContentDto` (clase base abstracta con todo el contenido opcional), `CreateJobTemplateDto` (`name` obligatorio), `UpdateJobTemplateDto` (`name` con `@IsOptionalNotNull()`), `CreateJobTemplateFromOfferDto` (solo `name`) y `CreateTemplateScheduleDto` (zona horaria + horas). El listado usa `PaginationDto`.

- **Reutiliza los DTOs de `jobs`** (`CreateJobPositionDto`, `CreateJobBenefitsDto`) y `CreateAddressDto`: un puesto, unos beneficios o una dirección incompletos se rechazan con un **400** igual que en una oferta.
- Los opcionales admiten `null`; los textos llevan `@Trim({ emptyToNull: true })`, así que un texto vacío equivale a no informarlo.
- **Sin fechas:** `startDate`, `endDate` o `sessions` dentro de `schedule` no existen en el DTO, así que el `ValidationPipe` (`whitelist`) los descarta sin error, igual que el `owner` o el `id` del body.

| Caso de uso | Qué hace | Errores |
| :---------- | :------- | :------ |
| `CheckJobTemplateNameUseCase` | `findByName` en el perfil; la propia plantilla no cuenta (`exceptId`) | 409 `TEMPLATE-NAME_ALREADY_EXISTS` (`JOB_TEMP-APP-USE-CHEC_JOB_TEMP_NAME-001`) |
| `CreateJobTemplateUseCase` | `countByOwner` ➔ `JobTemplateEntity.create()` ➔ `create` | 409 límite (`JOB_TEMP-DOM-ENT-JOB_TEMP-001`, o `JOB_TEMP-APP-USE-CREA_JOB_TEMP-001` si otra alta simultánea ocupó el último hueco); 400 reglas |
| `CreateJobTemplateFromOfferUseCase` | Lee la oferta con `JOB_OFFERS_REPOSITORY` ➔ `countByOwner` ➔ `fromJobOffer()` ➔ `create` | 404 `JOB-NOT_FOUND` (`JOB_TEMP-APP-USE-CREA_JOB_TEMP_FROM_OFFE-001`); 404 de otro perfil; 409 límite (`JOB_TEMP-DOM-ENT-JOB_TEMP-008` / `JOB_TEMP-APP-USE-CREA_JOB_TEMP_FROM_OFFE-002`) |
| `FindJobTemplateUseCase` | Por id, solo si `isOwnedBy(perfil activo)` | 404 `TEMPLATE-NOT_FOUND` (`JOB_TEMP-APP-USE-FIND_JOB_TEMP-001`), también si es de otro perfil |
| `FindMyJobTemplatesUseCase` | `findByOwner` del perfil activo, paginado | 404 perfil activo |
| `UpdateJobTemplateUseCase` | `update()` ➔ `update`; `null` si se borró entretanto | 404 `JOB_TEMP-APP-USE-UPDA_JOB_TEMP-001`; 400 |
| `DeleteJobTemplateUseCase` | `delete` (físico); `false` si ya no existía | 404 `JOB_TEMP-APP-USE-DELE_JOB_TEMP-001` |

| Servicio | Orquesta |
| :------- | :------- |
| `CreateJobTemplateService` | Dueño del perfil activo ➔ `CheckJobTemplateNameUseCase` ➔ `CreateJobTemplateUseCase` |
| `CreateJobTemplateFromOfferService` | Dueño ➔ `CheckJobTemplateNameUseCase` ➔ `CreateJobTemplateFromOfferUseCase` |
| `UpdateJobTemplateService` | `FindJobTemplateUseCase` ➔ si cambia `name`, `CheckJobTemplateNameUseCase` (sin contar la propia) ➔ `UpdateJobTemplateUseCase` |
| `DeleteJobTemplateService` | `FindJobTemplateUseCase` ➔ `DeleteJobTemplateUseCase` |

- El listado y el detalle tienen un solo caso de uso: el controlador los llamará directamente.
- Cambiar solo las mayúsculas o tildes del propio nombre está permitido (`gogós sábado` ➔ `Gogós Sábado`).
- **Límite estricto con huecos:** el recuento previo (`countByOwner`) anticipa el 409, y la persistencia lo garantiza. `MongoDBJobTemplatesRepository.create` guarda la plantilla en el primer hueco libre (`slot` 0..19); si otra alta simultánea ocupa el mismo hueco, el índice único `{ owner, slot }` la rechaza y se reintenta con el siguiente. Sin huecos libres devuelve `null` y el caso de uso responde **409**. Al borrar, el hueco queda libre solo. `slot` es un detalle de persistencia: no está en la entidad ni en la respuesta.

### Guardar una oferta como plantilla

`POST /job-templates/from-offer/:offerId` (con `name` en el body) copia el contenido de una oferta propia **del mismo perfil activo** que la publicó:

- Copia título, descripción, requisitos, lugar, dirección, puestos (sin sus `_id`) y beneficios.
- Del horario solo copia `timezone` y, si la oferta usó `sameHoursEveryDay: true`, el `startTime` / `endTime` de sus sesiones. Las fechas nunca.
- Sirve con cualquier oferta propia, aunque esté caducada o cancelada.
- El módulo lee la oferta con el puerto `JOB_OFFERS_REPOSITORY`, que exporta el `JobsModule` (solo lectura).

### Endpoints (detalle en la [guía](../guides/job-templates.md))

| Ruta | Qué hace |
| :--- | :------- |
| `POST /job-templates` | Crea una plantilla con el perfil activo |
| `POST /job-templates/from-offer/:offerId` | Crea una plantilla a partir de una oferta propia |
| `GET /job-templates` | Plantillas del perfil activo (paginadas, la última editada primero) |
| `GET /job-templates/:id` | Detalle, para precargar el formulario |
| `PATCH /job-templates/:id` | Edición parcial |
| `DELETE /job-templates/:id` | Borrado físico |

### Decisiones de diseño

- **Módulo independiente de `jobs`:** `job-templates` importa el dominio y la aplicación de `jobs` (entidades, enums, reglas y DTOs de puestos y beneficios), nunca su infraestructura. `jobs` no conoce las plantillas.
- **Schemas propios:** las reglas de persistencia son las contrarias a las de una oferta (campos opcionales, editable, borrado físico), así que no se reutilizan los schemas de `jobs`.
- **El dueño sale del perfil activo** (`PublisherEntity.fromActiveProfile`), igual que el publicador de una oferta. Para usar las plantillas de otra empresa, antes se cambia el perfil activo.
- **No publica sola:** la plantilla solo agiliza el formulario; publicar sigue siendo manual.
