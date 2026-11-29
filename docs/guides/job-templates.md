# 📋 Guía de Plantillas de Ofertas

Este documento describe cómo se crean, consultan, editan y borran las plantillas de ofertas en **Talent Hub**. Una plantilla guarda los datos que un perfil repite en sus ofertas (ej. una discoteca que busca gogós cada semana) para **precargar el formulario** de una oferta nueva. El modelo de datos y las reglas completas están en el [Diagrama ER (sección 3)](../architecture/entity-relationship-diagram.md).

> Todas las rutas son protegidas: requieren el JWT del backend en la cabecera `authorization` (ver [Autenticación](./authentication.md)).

---

## 1. Ubicación Arquitectónica

```text
src/
 ├── jobs/
 │   └── jobs.module.ts           # Exporta JOB_OFFERS_REPOSITORY (solo lectura, para guardar una oferta como plantilla)
 └── job-templates/
     ├── domain/
     │   ├── constants/           # JOB_TEMPLATE_RULES (20 plantillas por perfil)
     │   ├── entities/            # JobTemplateEntity (raíz), TemplateOwnerEntity, TemplateScheduleEntity
     │   ├── exceptions/          # JobTemplateErrors (TEMPLATE-*)
     │   └── repositories/        # JOB_TEMPLATES_REPOSITORY
     ├── application/
     │   ├── dtos/                # JobTemplateContentDto (base), Create/Update, CreateJobTemplateFromOfferDto
     │   ├── services/            # Create, CreateFromOffer, Update, Delete (consulta previa del nombre)
     │   └── use-cases/           # CheckName, Create, CreateFromOffer, Find, FindMy, Update, Delete
     ├── infrastructure/
     │   ├── controllers/         # JobTemplatesController (/job-templates)
     │   └── persistence/         # JobTemplateMapper, MongoDBJobTemplatesRepository, schemas/
     └── job-templates.module.ts  # Importa JobsModule
```

- **Módulo independiente:** `job-templates` importa el **dominio** y la **aplicación** de `jobs` (puestos, beneficios, enums, reglas y sus DTOs) y de `users` (`UserEntity`, enums), nunca su infraestructura. `jobs` no conoce las plantillas.
- **Schemas y mapper propios:** las reglas de persistencia son las contrarias a las de una oferta (campos opcionales, editable, borrado físico).

---

## 2. Endpoints

| Ruta                                        | Servicio / caso de uso              | Respuesta                  |
| :------------------------------------------ | :---------------------------------- | :------------------------- |
| `POST /api/job-templates`                   | `CreateJobTemplateService`          | **201** plantilla          |
| `POST /api/job-templates/from-offer/:offerId` | `CreateJobTemplateFromOfferService` | **201** plantilla          |
| `GET /api/job-templates`                    | `FindMyJobTemplatesUseCase`         | **200** página             |
| `GET /api/job-templates/:id`                | `FindJobTemplateUseCase`            | **200** plantilla          |
| `PATCH /api/job-templates/:id`              | `UpdateJobTemplateService`          | **200** plantilla          |
| `DELETE /api/job-templates/:id`             | `DeleteJobTemplateService`          | **200** plantilla borrada  |

### 🔒 Visibilidad por perfil

Todas las rutas trabajan con las plantillas del **perfil activo**. Cada plantilla pertenece a un perfil concreto (`owner` = usuario + `profileType` + `businessProfileId`):

| Perfil activo | Ve, edita y borra             |
| :------------ | :---------------------------- |
| Personal      | Solo sus plantillas personales |
| Empresa A     | Solo las de la empresa A       |
| Empresa B     | Solo las de la empresa B       |

Una plantilla de otro perfil (aunque sea del mismo usuario) responde **404**, igual que si no existiera. Para usar las plantillas de otra empresa, antes se cambia el perfil activo (`PATCH /users/me/active-profile`).

### Crear (`POST /job-templates`)

- Solo `name` es obligatorio (único en el perfil, sin distinguir mayúsculas ni tildes). Todo lo demás puede faltar.
- Lo que se informa debe ser válido: los puestos, la dirección y los beneficios van **completos** y con las mismas reglas que en una oferta.
- `schedule` lleva `timezone` y, opcionalmente, `startTime` + `endTime` (los dos o ninguno). **Sin fechas:** si llegan, el `ValidationPipe` las descarta, igual que el `owner` o el `id`.
- Máximo **20** plantillas por perfil, también con altas simultáneas (ver la nota de concurrencia en «Errores»).

```json
{
  "name": "Gogós sábado noche",
  "title": "Gogós para sesión de sábado en discoteca",
  "venueType": "NIGHTCLUB",
  "schedule": { "timezone": "Europe/Madrid", "startTime": "00:30", "endTime": "05:30" },
  "positions": [
    { "specialty": "GOGO", "danceStyles": [], "quantity": 2, "pay": { "amount": 15000, "currency": "EUR" } }
  ]
}
```

### Guardar una oferta como plantilla (`POST /job-templates/from-offer/:offerId`)

- Body: `{ "name": "..." }`. Copia el contenido de una oferta **publicada por el mismo perfil activo**, aunque esté caducada o cancelada.
- Del horario copia `timezone` y, si la oferta tenía el mismo horario todos los días, `startTime` / `endTime`. Las fechas nunca. Los puestos se copian sin su `id`.
- La oferta no se modifica.

### Listar y ver (`GET /job-templates`, `GET /job-templates/:id`)

- El listado se pagina con `page` y `limit` (1..50, por defecto 20), de la **última editada** a la más antigua.
- El detalle sirve para precargar el formulario de `POST /job-offers`.

### Editar (`PATCH /job-templates/:id`)

- Edición parcial: lo omitido no cambia; `null` o un texto vacío lo borran (salvo `name`). `address`, `schedule`, `positions` y `benefits` se reemplazan completos.
- Cambiar solo las mayúsculas o tildes del propio nombre está permitido.
- La entidad valida todos los cambios antes de aplicar ninguno, y el repositorio solo escribe el contenido (nunca `owner` ni `createdAt`).

### Borrar (`DELETE /job-templates/:id`)

- **Borrado físico:** una plantilla no es pública ni tiene postulaciones. Las ofertas publicadas a partir de ella no se ven afectadas.

---

## 3. Usar una plantilla

```text
GET /job-templates/:id  ──►  el cliente precarga el formulario  ──►  añade las fechas y edita lo que quiera
                                                                  ──►  POST /job-offers (validación habitual)
```

- La respuesta de una plantilla tiene **el mismo formato que el body de `POST /job-offers`** (importes en céntimos, puestos sin `id`), así que el cliente puede volcarla en el formulario tal cual.
- Para el horario, el cliente construye `{ timezone, sameHoursEveryDay: true, startDate, endDate, startTime, endTime }` con las horas de la plantilla y las fechas elegidas.
- Publicar no cambia la plantilla, y la oferta creada sigue siendo **inmutable**.

---

## 4. Errores

| Situación                                                      | Respuesta                                   | Código                                                 |
| :------------------------------------------------------------- | :------------------------------------------ | :----------------------------------------------------- |
| Body o query con formato inválido                              | **400** (`ValidationPipe`)                  | —                                                      |
| Solo una de las dos horas, o iguales                           | **400** `TEMPLATE-INVALID_SCHEDULE`         | `JOB_TEMP-DOM-ENT-TEMP_SCHE-002` / `003`               |
| Edición sin ningún campo                                       | **400** `TEMPLATE-NOTHING_TO_UPDATE`        | `JOB_TEMP-DOM-ENT-JOB_TEMP-003`                        |
| El perfil activo no existe                                     | **404** `USER-*_PROFILE_NOT_FOUND`          | `JOBS-DOM-ENT-PUBL-001` / `002`                        |
| Plantilla inexistente, con id mal formado o de otro perfil     | **404** `TEMPLATE-NOT_FOUND`                | `JOB_TEMP-APP-USE-FIND_JOB_TEMP-001`                   |
| Oferta de origen inexistente o con id mal formado              | **404** `JOB-NOT_FOUND`                     | `JOB_TEMP-APP-USE-CREA_JOB_TEMP_FROM_OFFE-001`         |
| Oferta de origen publicada por otro perfil                     | **404** `JOB-NOT_FOUND`                     | `JOB_TEMP-DOM-ENT-JOB_TEMP-007`                        |
| Nombre ya en uso en el perfil                                  | **409** `TEMPLATE-NAME_ALREADY_EXISTS`      | `JOB_TEMP-APP-USE-CHEC_JOB_TEMP_NAME-001`              |
| El perfil ya tiene 20 plantillas                               | **409** `TEMPLATE-LIMIT_REACHED`            | `JOB_TEMP-DOM-ENT-JOB_TEMP-001` / `008` (con altas simultáneas, `JOB_TEMP-APP-USE-CREA_JOB_TEMP-001` / `CREA_JOB_TEMP_FROM_OFFE-002`) |

El detalle de cada código está en las tablas «Dominio» y «Aplicación» del [Diagrama ER (sección 3)](../architecture/entity-relationship-diagram.md).

> //! **Concurrencia:** las consultas previas (nombre y recuento) pueden superarse a la vez con peticiones simultáneas, así que la base de datos tiene la última palabra:
>
> - **Nombre:** el índice único (con la misma collation) rechaza la segunda alta y el `MongooseExceptionFilter` responde **409**.
> - **Límite de 20:** cada plantilla ocupa un hueco (`slot` 0..19) con índice único por perfil. El repositorio elige el primer hueco libre y, si otra alta se lo quita, reintenta con el siguiente; sin huecos libres responde **409** `TEMPLATE-LIMIT_REACHED` (`JOB_TEMP-APP-USE-CREA_JOB_TEMP-001` / `JOB_TEMP-APP-USE-CREA_JOB_TEMP_FROM_OFFE-002`). Nunca puede haber 21.

---

**Main menu:** [README.md](../../README.md) || **Previous:** [Ofertas de Empleo](./job-offers.md) || **Next:** [Diagramas ER](../architecture/entity-relationship-diagram.md)
