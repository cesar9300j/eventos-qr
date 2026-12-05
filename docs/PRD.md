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

### **Organización de funcionalidades por módulos**

El sistema NexoLIVE utiliza una arquitectura organizada por funcionalidades del producto. Las seis funcionalidades definidas para el MVP se agrupan en cuatro módulos principales dentro de `src/`, evitando crear carpetas independientes para operaciones que pertenecen a una misma funcionalidad.

| Módulo       | Funcionalidades agrupadas                                                       | Ubicación          |
| ------------ | ------------------------------------------------------------------------------- | ------------------ |
| Eventos      | Administración de eventos y gestión de sus categorías.                          | `src/events/`      |
| Asistentes   | Registro y administración de asistentes.                                        | `src/attendees/`   |
| Entradas     | Generación de entradas digitales con códigos QR únicos y consulta de entradas.  | `src/tickets/`     |
| Validaciones | Validación de códigos QR con cámara y prevención del uso duplicado de entradas. | `src/validations/` |

**Criterios de organización:**

- La consulta de entradas forma parte del módulo `tickets`; por tanto, no requiere una carpeta independiente llamada `ticket-lists`.
- La prevención del uso duplicado de entradas forma parte del proceso de validación; por tanto, no requiere una carpeta independiente llamada `access-controls`.
- La gestión de categorías se integra en el módulo `events`, de acuerdo con el modelo de datos aprobado, que contempla las tablas `categories` y `event_categories`.
- Cada módulo mantiene sus propios modelos y, conforme avance la implementación, incorporará las consultas SQL, rutas y demás componentes correspondientes a su responsabilidad.

Esta organización mantiene las seis funcionalidades del MVP y establece cuatro módulos principales, agrupados según sus responsabilidades dentro del sistema.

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

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones. El modelo tiene 6 tablas e incluye una relación muchos-a-muchos entre `events` y `categories` mediante la tabla intermedia `event_categories`.

### 8.1 Diagrama entidad-relación

```mermaid
erDiagram
    EVENTS ||--o{ TICKETS : "tiene"
    ATTENDEES ||--o{ TICKETS : "recibe"
    TICKETS ||--o{ VALIDATIONS : "registra"
    EVENTS ||--o{ EVENT_CATEGORIES : "se_clasifica"
    CATEGORIES ||--o{ EVENT_CATEGORIES : "incluye"

    EVENTS {
        int id PK
        varchar title
        text description
        timestamptz event_date
        varchar location
        int capacity
        varchar status
    }
    ATTENDEES {
        int id PK
        varchar full_name
        varchar email
    }
    TICKETS {
        int id PK
        int event_id FK
        int attendee_id FK
        varchar qr_code UK
        varchar status
        timestamptz issued_at
    }
    VALIDATIONS {
        int id PK
        int ticket_id FK
        timestamptz validated_at
        varchar result
    }
    CATEGORIES {
        int id PK
        varchar name UK
    }
    EVENT_CATEGORIES {
        int event_id PK,FK
        int category_id PK,FK
    }

## 9. Reto técnico distintivo

El reto técnico consiste en generar códigos QR únicos para cada entrada y validarlos mediante la cámara de un dispositivo. Se resolverá utilizando una biblioteca para generar los códigos QR y otra herramienta para leerlos y comprobar su autenticidad. El sistema también verificará que cada entrada no haya sido utilizada anteriormente.

## 10. Riesgos y preguntas abiertas

- Fallas en la cámara o dificultades para leer los códigos QR.
- Problemas de conexión a Internet durante la validación de entradas.
- Riesgo de que una entrada sea compartida o utilizada por otra persona.
- Definir cómo se manejará la validación cuando no haya conexión a Internet.
- Determinar qué medidas de seguridad protegerán los datos de los asistentes.


```
