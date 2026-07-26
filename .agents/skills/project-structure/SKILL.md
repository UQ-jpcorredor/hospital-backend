---
name: project-structure
description: Usar al crear la estructura de carpetas de un nuevo bounded context, o al dudar dónde debe vivir un archivo nuevo (entidad, caso de uso, controlador, módulo). Consulta antes de crear cualquier carpeta que no exista todavía en el proyecto.
---

# Estructura del proyecto

## Árbol completo

```
hospital-backend/
├── .agents/
│   └── skills/                        # Skills de este proyecto (no se toca en runtime)
├── docs/
│   └── decision-log.md                # Bitácora viva de decisiones (ver skill decision-log)
├── docker-compose.yml
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── shared/                        # Kernel compartido entre bounded contexts
│   │   ├── domain/
│   │   │   ├── domain-error.ts         # Clase base de errores de dominio
│   │   │   └── aggregate-root.ts       # Clase base opcional (manejo de eventos pendientes)
│   │   └── infrastructure/
│   │       └── event-bus.module.ts     # Wiring de EventEmitter2
│   │
│   ├── pacientes/
│   │   ├── domain/
│   │   │   ├── paciente.entity.ts
│   │   │   ├── value-objects/numero-documento.vo.ts
│   │   │   ├── ports/paciente-repository.port.ts
│   │   │   └── errors/paciente-ya-registrado.error.ts
│   │   ├── application/
│   │   │   ├── registrar-paciente.use-case.ts
│   │   │   └── buscar-paciente.use-case.ts
│   │   ├── infrastructure/
│   │   │   ├── http/
│   │   │   │   ├── pacientes.controller.ts
│   │   │   │   └── dto/
│   │   │   │       ├── crear-paciente-request.dto.ts
│   │   │   │       └── paciente-response.dto.ts
│   │   │   └── persistence/
│   │   │       ├── paciente-orm.entity.ts
│   │   │       ├── paciente.mapper.ts
│   │   │       └── typeorm-paciente.repository.ts
│   │   └── pacientes.module.ts
│   │
│   ├── medicos/                       # misma forma que pacientes/
│   ├── agenda/                        # mismo patrón + eventos: CitaConfirmada, CitaAtendida
│   ├── historia-clinica/              # mismo patrón + event-store en vez de repository
│   │   ├── domain/
│   │   │   ├── historia-clinica.entity.ts
│   │   │   ├── entrada-clinica.entity.ts
│   │   │   ├── events/
│   │   │   │   ├── historia-clinica-creada.event.ts
│   │   │   │   └── entrada-clinica-agregada.event.ts
│   │   │   └── ports/historia-clinica-event-store.port.ts
│   │   └── infrastructure/persistence/typeorm-historia-clinica-event-store.ts
│   │
│   ├── facturacion/                   # mismo patrón + listener que escucha CitaAtendida
│   └── farmacia/                      # alcance mínimo: listener de RecetaRegistrada
│
└── test/                              # no aplica en el alcance actual (ver nota en ai-agent-instructions)
```

## Reglas de consistencia entre bounded contexts

- Todos los contextos siguen la misma forma interna: `domain/ → application/ → infrastructure/`.
- El nombre de carpeta del bounded context va en minúsculas, kebab-case si es compuesto
  (`historia-clinica`, no `historiaClinica` ni `HistoriaClinica`).
- Cada bounded context tiene su propio `<contexto>.module.ts` que se registra en `app.module.ts`.
- Los listeners de eventos (suscriptores de otro contexto) viven en
  `infrastructure/listeners/` del contexto que **reacciona**, nunca en el contexto que emite.

## Kernel compartido (`shared/`)

Solo contiene lo mínimo verdaderamente transversal: clase base de error de dominio, y el
wiring del event bus. No debe convertirse en un lugar donde se filtre lógica de negocio de
ningún bounded context específico — si algo parece "compartido" pero en realidad pertenece a
un contexto, va dentro de ese contexto.
