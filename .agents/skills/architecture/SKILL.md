---
name: architecture
description: Usar al iniciar la implementación de cualquier módulo, al decidir cómo organizar capas (dominio/aplicación/infraestructura), o al dudar sobre qué patrón aplica a qué parte del sistema. Consulta este skill antes de crear la estructura de un nuevo bounded context.
---

# Arquitectura del proyecto

## Decisión base: DDD + Arquitectura Hexagonal + SOLID

Se combinan porque son complementarios, no porque la lista de patrones lo permitiera:
- **DDD** organiza el *qué* del negocio (bounded contexts, agregados, lenguaje ubicuo).
- **Hexagonal** organiza el *cómo* técnico: el dominio no depende de NestJS, TypeORM/Prisma,
  ni de HTTP. Las dependencias entran por puertos (interfaces) definidos en el dominio,
  implementados por adaptadores en infraestructura.
- **SOLID** son las reglas de diseño a nivel de clase que hacen que lo anterior no se degrade
  con el tiempo (ej. Repository cumple Dependency Inversion; separar casos de uso cumple
  Single Responsibility).

## Capas por bounded context

```
<contexto>/
├── domain/           # Entidades, Value Objects, Aggregate Roots, eventos, puertos (interfaces)
├── application/       # Casos de uso (orquestan el dominio, no tienen lógica de negocio)
└── infrastructure/    # Adaptadores: controladores HTTP, repositorios concretos (TypeORM), etc.
```

El `domain` nunca importa nada de `infrastructure`. Ver skill `hexagonal` para el detalle de
puertos/adaptadores y `project-structure` para el árbol de carpetas completo.

## Priorización de profundidad por módulo (por restricción de tiempo)

No todos los bounded contexts se implementan con el mismo nivel de profundidad. Esta es una
decisión deliberada, no un atajo: se prioriza demostrar dominio real de los patrones en menos
módulos, en vez de aplicarlos superficialmente en todos.

- **Nivel 1 (profundidad completa):** Historia Clínica (Event Sourcing), Agenda (emisor de
  eventos), Facturación (consumidor de eventos). Estos tres módulos, juntos, demuestran el
  flujo completo: agregado con lógica rica → evento de dominio → efecto en otro contexto.
- **Nivel 2 (CRUD con la misma arquitectura):** Pacientes, Médicos. Hexagonal + Repository,
  casos de uso simples, sin lógica de negocio compleja.
- **Nivel 3 (mínimo consistente):** Farmacia, como suscriptor de un evento de Historia Clínica.
  Refuerza el patrón de eventos sin requerir un dominio propio extenso.

## Patrones descartados y por qué (para el Cuestionario)

- **Outbox:** resuelve entrega garantizada de eventos hacia sistemas externos (colas, mensajería
  real). En este proyecto los eventos se consumen dentro del mismo proceso/monolito, así que
  el riesgo que Outbox mitiga no está presente todavía. Se registra como extensión futura si el
  sistema creciera a microservicios.
- **Saga:** resuelve transacciones distribuidas con pasos compensables entre varios servicios.
  Aquí Agenda → Facturación es un flujo de un solo paso (un evento, una reacción), no una
  secuencia multi-paso que requiera compensación. Se habría considerado si, por ejemplo,
  la reserva de un turno necesitara bloquear inventario de Farmacia y revertir ambas cosas
  ante un fallo.
- **Pub/Sub como patrón aparte:** ya cubierto por Eventos de Dominio + el event bus interno de
  NestJS (`EventEmitter2` o `@nestjs/cqrs`). Añadir Pub/Sub como capa adicional sería duplicar
  el mismo mecanismo con otro nombre.

## Ambiente

Docker Compose para levantar el backend NestJS + base de datos (PostgreSQL). Ver
`docker-compose.yml` en la raíz del proyecto (no versionado como skill, es infraestructura).
