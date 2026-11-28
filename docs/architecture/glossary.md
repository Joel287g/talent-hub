# 📖 Glosario de Términos Técnicos

Este glosario define los conceptos clave, patrones y terminología utilizados en la Arquitectura de **Talent Hub**. Su objetivo es mantener un lenguaje ubicuo (Ubiquitous Language) estandarizado para todo el equipo de desarrollo.

---

## A

- **Adaptador (Adapter):** Es la implementación técnica y concreta de un Puerto. Su trabajo es interactuar con el mundo exterior.
  - _Ejemplo:_ `MongoDBUsersRepository` es un adaptador que conecta nuestro sistema con MongoDB.

- **Aislamiento entre Módulos (Bounded Context Isolation):** Principio arquitectónico que prohíbe que un módulo de negocio (ej. `users`) acceda directamente a la capa de infraestructura privada de otro módulo (ej. `jobs`), obligando a interactuar únicamente a través de contratos públicos o puertos.
- **Archivo de Barril (Barrel File / `index.ts`):** Fichero `index.ts` situado en cada carpeta que re-exporta de forma nominal sus elementos públicos para proteger el encapsulamiento y evitar _deep imports_ desde el exterior.
- **Arquitectura Hexagonal (Puertos y Adaptadores):** Patrón de diseño de software que busca aislar el núcleo de negocio (Dominio) de las tecnologías externas (Bases de datos, HTTP, UI) mediante el uso de interfaces (Puertos).

---
---

## B

- **Borrado Lógico (Soft Delete):** Eliminar un registro marcándolo con un estado en lugar de borrar el documento. Las ofertas de empleo eliminadas pasan a `CANCELLED` (`cancelledAt`) para que quienes se postularon conserven la prueba de lo que se les ofreció; el schema bloquea los borrados físicos.
- **BaseException:** Clase base de error que hereda nativamente de `Error` en JavaScript. Mantiene la capa de Dominio 100% pura y agnóstica a NestJS o protocolos HTTP, encapsulando el `statusCode`, `code`, `cause` y `metadata`.

---
---

## C

- **Caducidad (`expiresAt`):** Momento en que una oferta de empleo deja de aparecer en el listado público: 14 días después de publicarla o renovarla, o el inicio del trabajo si llega antes. No es un estado: el listado filtra `expiresAt > ahora` (ver [Ofertas de Empleo](../guides/job-offers.md)).
- **Caso de Uso (Use Case / Interactor):** Clase que pertenece a la capa de Aplicación. Su única responsabilidad es orquestar un flujo específico del sistema. Recibe peticiones, delega validaciones a la Entidad y ordena al Repositorio guardar o buscar. **No contiene lógica de negocio pura.**
- **Composition Root (Raíz de Composición):** Único punto del módulo (en NestJS, los archivos `*.module.ts`) autorizado para importar simultáneamente `domain`, `application` e `infrastructure` con el fin de ensamblar los tokens `Symbol` con sus adaptadores concretos.

---
---

## D

- **Deep Import (Importación Profunda):** Antipatrón que consiste en importar directamente un subarchivo interno desde fuera de su carpeta (ej. `@common/domain/exceptions/base-exception`) saltándose su archivo de barril (`index.ts`), rompiendo el encapsulamiento del módulo.
- **DDD (Domain-Driven Design):** Enfoque de desarrollo de software que centra su arquitectura y diseño en las reglas exactas y el lenguaje del negocio en el mundo real.
- **DTO (Data Transfer Object):** Objeto "tonto" (sin comportamiento ni lógica) utilizado exclusivamente para transportar datos desde la petición HTTP (Controller) hacia el Caso de Uso. Valida formatos superficiales (ej. que un campo sea string).

---
---

## E

- **Entidad (Entity):** Objeto de la capa de Dominio que posee una **identidad única** (un ID). Encapsula el estado de un concepto de negocio y las reglas que dictan cómo puede mutar ese estado a lo largo del tiempo.
  - _Nota:_ Evitamos el "Modelo Anémico" (entidades que solo tienen getters/setters y cero lógica). Usamos un método `static create()` (Factory) para asegurar su integridad al nacer.
- **Estrategia (Strategy / Passport):** Adaptador de infraestructura que define cómo se autentica una petición. En nuestro proyecto, `JwtStrategy` verifica el JWT y, en su método `validate()`, comprueba la integridad del usuario (existe y está `ACTIVE`) mediante el puerto `USERS_REPOSITORY`.
- **ERROR_GENERATOR:** Marcador / Snippet utilizado por la extensión de VS Code [Error codes generator](https://marketplace.visualstudio.com/items?itemName=Joel287g.error-codes-generator). Al ejecutar la extensión, este string se reemplaza automáticamente por un código único secuencial basado en la ruta del archivo (ej. `USER-DOM-EXC-USER_ERRO-001`: módulo, capa, carpeta, archivo y secuencial).
- **Exception Filter (Filtro de Excepciones):** Capa de la Infraestructura en NestJS encargada de atrapar errores (ej. un error de duplicidad en Mongo o un error personalizado del dominio) antes de que lleguen al cliente, mapeándolos a una respuesta HTTP estandarizada.

---
---

## F

- **FilterException:** Interfaz definida en la capa de Infraestructura compartida que dicta el contrato de respuesta JSON estricto y uniforme para cualquier excepción capturada en la aplicación.
- **Fuga de Infraestructura (Infrastructure Leak):** Antipatrón arquitectónico que ocurre cuando detalles técnicos de librerías externas (como usar `Types.ObjectId` de Mongoose dentro de un DTO o Caso de Uso) contaminan el Dominio o la capa de Aplicación. Rompe por completo el aislamiento de la Arquitectura Hexagonal.

- **Firebase Admin SDK (`firebase-admin`):** Librería de servidor de Firebase. En nuestro proyecto solo verifica el ID token que Firebase Authentication emite al frontend. La configura el `FirebaseConfigService` y se inyecta con el token `FIREBASE_AUTH`, únicamente en el adaptador `FirebaseIdentityProvider`.

---
---

## G

- **Guard:** Componente de la capa de Infraestructura (nativo en NestJS) que decide si una petición puede alcanzar el Controller. El `JwtAuthGuard` se registra globalmente (`APP_GUARD`) y exige un JWT válido salvo en las rutas marcadas con `@PublicJwt()`.

---
---

## I

- **ID Token de Firebase:** JWT firmado por Google (`RS256`, válido 1 hora) que Firebase Authentication entrega al cliente tras iniciar sesión. Identifica al usuario por su `uid`. El backend lo verifica con el Firebase Admin SDK y lo canjea por su propio JWT; nunca lo usa para las peticiones normales.
- **Interceptor:** Componente de la capa de Infraestructura (nativo en NestJS) que envuelve el flujo de la petición HTTP. Permite ejecutar lógica antes y después de que la petición alcance el Caso de Uso (Controller). Es el lugar ideal para aislar lógica transversal (cross-cutting concerns) como logging o mutación de respuestas, manteniendo los Casos de Uso limpios.
- **Inyección de Dependencias (DI):** Patrón de diseño en el que las clases no crean a sus propias dependencias (ej. no hacen `new Repository()`), sino que las reciben por el constructor. NestJS se encarga de inyectarlas usando un contenedor IoC (Inversion of Control).

---
---

## J

- **JWT (JSON Web Token):** Token firmado por el backend (`AuthService.sign()`) que identifica la sesión del usuario. Su payload (`JwtPayload`) solo contiene el `id` interno del usuario y **no está cifrado**, por lo que nunca debe incluir datos sensibles.

---
---

## M

- **Middleware:** Componente de la capa de Infraestructura que se ejecuta antes que los Guards, Interceptores y Controllers. El `SnifferMiddleware` registra la telemetría aquí para incluir también las peticiones rechazadas por un Guard, que nunca llegan a los Interceptores.
- **Magic Strings (Cadenas Mágicas):** Antipatrón que consiste en escribir cadenas de texto literales en el código (ej. `'SnifferMiddleware'`) en lugar de utilizar variables, constantes dinámicas (como `SnifferMiddleware.name`) o enums. Generan un código frágil, propenso a errores de tipeo y difícil de refactorizar.
- **Mapper (Mapeador):** Clase utilitaria de la capa de Infraestructura que traduce los datos entre dos mundos.
  - `toDomain`: Convierte un documento de MongoDB en una `Entity` pura.
  - `toPersistence`: Convierte una `Entity` pura en un formato que Mongoose entienda.
  - `toResponse`: Convierte una `Entity` pura en un objeto plano para la respuesta HTTP, sin las propiedades privadas (`_`).

---
---

## O

- **Orquestar (Orquestación):** Es la acción exclusiva de los Casos de Uso (Capa de Aplicación). Significa coordinar el flujo de información entre la entrada del usuario, las Entidades de Dominio y los Puertos (Repositorios), sin ejecutar lógica de negocio pura ni tocar infraestructura directamente. Es el "director de orquesta" del sistema.

---
---

## P

- **Publicador (Publisher):** Usuario y perfil (personal o una de sus empresas) con el que se publica una oferta de empleo. Sale siempre del **Perfil Activo** del usuario autenticado (`PublisherEntity.fromActiveProfile`), nunca del body, para que nadie publique en nombre de una empresa ajena.
- **Perfil Activo (Active Profile):** Perfil con el que el usuario está operando en cada momento: su perfil personal o una de sus cuentas de empresa (`activeProfileType` + `activeBusinessProfileId`). Decide qué datos muestra el cliente y se cambia con `UserEntity.switchActiveProfile()` (ver [Perfiles de Usuario](../guides/user-profiles.md)).
- **Plantilla de Oferta (Job Template):** Datos reutilizables de una oferta de empleo que un perfil guarda para precargar el formulario al publicar (ej. una discoteca que busca gogós cada semana). Puede estar a medias, no lleva fechas, se edita y se borra de verdad, y solo la ve el perfil que la creó. No publica nada por sí sola (ver [Diagrama ER, sección 3](./entity-relationship-diagram.md)).
- **Primitive Obsession (Obsesión por Primitivos):** Antipatrón de diseño donde se utilizan tipos primitivos (`string`, `number`) para representar conceptos de negocio complejos (ej. usar un `string` para un UID en lugar de una clase propia).
- **Proveedor de Identidad (Identity Provider):** Servicio externo que autentica al usuario y emite un token que lo identifica (en nuestro caso, Firebase Authentication). El dominio lo abstrae con el puerto `IdentityProvider` (`IDENTITY_PROVIDER`), que devuelve una `VerifiedIdentity` (`uid`, `email`, `emailVerified`, `provider`). Su adaptador es `FirebaseIdentityProvider`.
- **Puerto (Port):** Interfaz definida en la capa de Dominio que dicta un contrato estricto de lo que el sistema necesita hacer (ej. `UsersRepository`, `IdentityProvider`), sin importar cómo se implemente técnicamente.

---
---

## R

- **Regla de Dependencia (Dependency Rule):** Principio rector de la Arquitectura Hexagonal que dicta que las dependencias del código fuente solo pueden apuntar hacia el interior (`infrastructure -> application -> domain`). Las capas internas jamás pueden conocer ni importar elementos de las capas exteriores.

---
---

## S

- **Symbol:** Tipo de dato primitivo en JavaScript que garantiza un valor único e irrepetible en memoria. Lo utilizamos como Token de inyección en NestJS para poder inyectar Interfaces puras sin colisiones en el contenedor de dependencias.

---
---

## T

- **Telemetría (Telemetry):** El proceso de recopilación automatizada de datos sobre el comportamiento interno del sistema en tiempo real (ej. tiempos de procesamiento HTTP, IPs, códigos de estado, cabeceras). En nuestro proyecto, está aislada y gestionada por el `SnifferModule`.
- **Thread-Safe (Seguro contra concurrencia):** Diseño de código que garantiza que el sistema funcionará correctamente cuando múltiples usuarios o hilos ejecuten el mismo proceso simultáneamente. Es crucial en Node.js al inyectar dependencias Singleton (como el `LoggerService`) para evitar que el estado o el contexto de la petición del Usuario A sobrescriba accidentalmente el del Usuario B.

---
---

## V

- **Value Object (Objeto de Valor):** Objeto inmutable de la capa de Dominio que representa una característica descriptiva. **No tiene identidad (ID)** y se distingue únicamente por su valor. Se autovalida al instanciarse.
  - _Ejemplo:_ `UidValueObject`, `Phone`, `MoneyEntity` (importe en céntimos enteros). Si dos UIDs tienen el mismo texto, son exactamente el mismo objeto de valor para el negocio.

---
---

**Main menu:** [README.md](../../README.md) || **Next:** [Estándares de Arquitectura Hexagonal](./hexagonal-standards.md)
