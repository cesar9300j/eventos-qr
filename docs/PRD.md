# PRD · Eventos QR

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo               | Valor                        |
| ------------------- | ---------------------------- |
| Alumno              | Julio Amundaray              |
| Proyecto n.º        | 22                           |
| Sitio de referencia | Eventbrite                   |
| Compañero revisor   | ferdiaz0905-code             |
| URL desplegada      | (se completa en el Sprint 5) |

## 1. Problema

Los organizadores de eventos necesitan verificar las entradas y controlar el acceso de los asistentes.
La revisión manual puede generar retrasos, errores y permitir el uso de entradas duplicadas.
Eventos QR facilita este proceso mediante entradas digitales con códigos QR únicos y verificables.

## 2. Usuarios

- **Usuario principal:** Organizador de eventos que necesita registrar asistentes, generar entradas digitales y validar su autenticidad desde un dispositivo móvil.
- **Usuario secundario:** Asistente al evento que recibe su entrada con código QR y la presenta al momento de ingresar.

## 3. Objetivo y métrica de éxito

Permitir que los organizadores validen las entradas mediante códigos QR en menos de 5 segundos por asistente, identificando las entradas válidas y evitando que un mismo código sea utilizado más de una vez.

## 4. Alcance del MVP

1. Registrar y administrar eventos.
2. Registrar los datos de los asistentes.
3. Generar entradas digitales con códigos QR únicos.
4. Consultar y visualizar las entradas emitidas.
5. Validar los códigos QR mediante la cámara de un dispositivo.
6. Evitar que una misma entrada sea utilizada más de una vez.

### Funcionalidades → carpetas de `src/` (screaming architecture)

Cada funcionalidad del alcance será una carpeta en `src/`. Nómbralas en inglés y en plural.

| Funcionalidad                  | Carpeta             |
| ------------------------------ | ------------------- |
| Administración de eventos      | src/events          |
| Registro de asistentes         | src/attendees       |
| Generación de entradas QR      | src/tickets         |
| Consulta de entradas           | src/ticket-lists    |
| Validación de códigos QR       | src/validations     |
| Control de entradas duplicadas | src/access-controls |

## 5. Fuera de alcance

- Procesamiento de pagos en línea.
- Venta de entradas mediante plataformas externas.
- Envío automático de entradas por SMS.
- Aplicación móvil independiente para Android o iOS.
- Integración con sistemas externos de control de acceso.

## 6. Requisitos funcionales

| ID    | Requisito                                                                    | Prioridad (alta, media, baja) |
| ----- | ---------------------------------------------------------------------------- | ----------------------------- |
| RF-01 | El sistema debe permitir registrar y administrar eventos.                    | alta                          |
| RF-02 | El sistema debe permitir registrar los datos de los asistentes.              | alta                          |
| RF-03 | El sistema debe generar entradas digitales con códigos QR únicos.            | alta                          |
| RF-04 | El sistema debe permitir consultar las entradas emitidas.                    | media                         |
| RF-05 | El sistema debe validar los códigos QR mediante la cámara de un dispositivo. | alta                          |
| RF-06 | El sistema debe impedir que una entrada validada vuelva a utilizarse.        | alta                          |

## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.

## 8. Modelo de datos

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones.
GitHub dibuja diagramas Mermaid; edita este ejemplo:

```mermaid
erDiagram
  EVENT ||--o{ TICKET : tiene
  ATTENDEE ||--o{ TICKET : recibe
  TICKET ||--o{ VALIDATION : registra
  EVENT {
    int id PK
    text nombre
    text descripcion
    timestamptz fecha
    text lugar
  }
  ATTENDEE {
    int id PK
    text nombre
    text correo
  }
  TICKET {
    int id PK
    int event_id FK
    int attendee_id FK
    text qr_code UK
    text estado
    timestamptz fecha_emision
  }
  VALIDATION {
    int id PK
    int ticket_id FK
    timestamptz fecha_validacion
    text resultado
  }

```

## 9. Reto técnico distintivo

El reto técnico consiste en generar códigos QR únicos para cada entrada y validarlos mediante la cámara de un dispositivo. Se resolverá utilizando una biblioteca para generar los códigos QR y otra herramienta para leerlos y comprobar su autenticidad. El sistema también verificará que cada entrada no haya sido utilizada anteriormente.

## 10. Riesgos y preguntas abiertas

- Fallas en la cámara o dificultades para leer los códigos QR.
- Problemas de conexión a Internet durante la validación de entradas.
- Riesgo de que una entrada sea compartida o utilizada por otra persona.
- Definir cómo se manejará la validación cuando no haya conexión a Internet.
- Determinar qué medidas de seguridad protegerán los datos de los asistentes.

## Modelo de datos inicial

Para dar soporte a los requisitos funcionales (RF-01 a RF-06), se ha diseñado un modelo de datos relacional inicial. La tecnología de base de datos prevista para el proyecto es PostgreSQL.

Este modelo está sujeto a ajustes y mejoras durante el desarrollo de los próximos Sprints.

### Entidades principales

| Entidad        | Campos principales                                                                    | Función                                                          |
| :------------- | :------------------------------------------------------------------------------------ | :--------------------------------------------------------------- |
| **EVENT**      | `id` (PK), `title`, `description`, `event_date`, `location`, `capacity`, `status`     | Almacena la información de cada evento creado.                   |
| **ATTENDEE**   | `id` (PK), `full_name`, `email`                                                       | Almacena los datos de los asistentes registrados.                |
| **TICKET**     | `id` (PK), `event_id` (FK), `attendee_id` (FK), `qr_code` (UK), `status`, `issued_at` | Representa la entrada de un asistente a un evento.               |
| **VALIDATION** | `id` (PK), `ticket_id` (FK), `validated_at`, `result`                                 | Registra el historial de intentos de validación de un código QR. |

### Relaciones entre las entidades

1. **EVENT 1:N TICKET:** Un evento puede tener muchas entradas emitidas; cada entrada pertenece a un solo evento.
2. **ATTENDEE 1:N TICKET:** Un asistente puede tener varias entradas; cada entrada pertenece a un solo asistente.
3. **TICKET 1:N VALIDATION:** Una entrada puede tener varios registros de validación (por ejemplo, intentos fallidos o exitosos de escaneo en la puerta).

### Diccionario de Claves

- **PK (Primary Key):** Identifica de manera única cada registro.
- **FK (Foreign Key):** Relaciona una tabla con otra.
- **UK (Unique Key):** Garantiza que un valor no se repita. En este caso, `qr_code` debe ser único para que ninguna entrada comparta el mismo código.

### Diagrama Entidad-Relación (ER)

```mermaid
erDiagram
    EVENT ||--o{ TICKET : "tiene"
    ATTENDEE ||--o{ TICKET : "compra"
    TICKET ||--o{ VALIDATION : "registra"

    EVENT {
        int id PK
        string title
        string description
        datetime event_date
        string location
        int capacity
        string status
    }
    ATTENDEE {
        int id PK
        string full_name
        string email
    }
    TICKET {
        int id PK
        int event_id FK
        int attendee_id FK
        string qr_code UK
        string status
        datetime issued_at
    }
    VALIDATION {
        int id PK
        int ticket_id FK
        datetime validated_at
        string result
    }

```
