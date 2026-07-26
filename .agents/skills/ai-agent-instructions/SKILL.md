---
name: ai-agent-instructions
description: Usar SIEMPRE antes de implementar cualquier funcionalidad en este proyecto (nuevo módulo, entidad, caso de uso, endpoint, patrón). Define el protocolo de trabajo del agente: qué skills consultar, en qué orden, qué patrones están aprobados y cuáles están explícitamente prohibidos, y cuándo registrar una decisión en decision-log.
---

# Protocolo de trabajo del agente en este proyecto

Este proyecto es una prueba técnica: un backend de gestión clínica/hospitalaria en NestJS.
Antes de escribir código, sigue siempre este protocolo.

## 1. Orden de consulta de skills

Para **cualquier tarea nueva**, consulta en este orden (solo los que apliquen):

1. `hospital-domain` — para entender de qué bounded context se trata y su lenguaje ubicuo.
2. `architecture` — para recordar las decisiones estructurales ya tomadas.
3. `ddd-guidelines` — antes de crear/modificar una Entity, Value Object o Aggregate Root.
4. `hexagonal` — antes de crear un puerto o un adaptador.
5. `repository-pattern` — antes de implementar persistencia.
6. `domain-events` — si la acción del dominio debe notificar algo a otro módulo.
7. `event-sourcing` — **ÚNICAMENTE** si estás trabajando dentro del bounded context de Historia Clínica.
8. `naming-and-style` y `api-guidelines` — al escribir cualquier código o endpoint.

> Nota: testing no fue solicitado en el alcance de esta prueba, por lo que no hay skill de
> testing. No generes suites de pruebas salvo que el usuario lo pida explícitamente.

## 2. Patrones aprobados para este proyecto (lista cerrada)

Estos son los ÚNICOS patrones que puedes usar. No introduzcas ninguno fuera de esta lista sin que el usuario lo apruebe explícitamente:

- Domain-Driven Design (obligatorio)
- Principios SOLID (obligatorio)
- Arquitectura Hexagonal (Puertos y Adaptadores)
- Repository
- Eventos de Dominio
- Event Sourcing — **restringido exclusivamente al agregado Historia Clínica**

## 3. Patrones explícitamente descartados (no implementar)

- Outbox pattern
- Saga
- Pub/Sub como mecanismo aparte (los Eventos de Dominio ya cubren esta necesidad)

Si en algún punto crees que uno de estos resolvería mejor un problema, **no lo implementes**: detente y pregunta al usuario primero. La razón de no usarlos ya está documentada en `decision-log` — no la repitas sin validar.

## 4. Regla de alcance para Event Sourcing

Event Sourcing aplica **solo** al agregado `HistoriaClinica`. Ningún otro agregado (Paciente, Médico, Cita, Factura, Receta) debe reconstruir su estado a partir de un stream de eventos. Los demás agregados usan persistencia de estado convencional vía Repository.

## 5. Registro de decisiones (obligatorio)

Cada vez que tomes una decisión de diseño no trivial (elegir un patrón, descartar uno, definir un bounded context, decidir qué es agregado vs entidad, etc.), agrega una entrada breve en el archivo de `decision-log` correspondiente **antes de continuar con la implementación**. Este registro alimenta directamente el Cuestionario final del proyecto — debe quedar claro y trazable sin que el usuario tenga que reconstruirlo de memoria.

## 6. Cuando algo no esté claro

Si una instrucción del usuario entra en conflicto con las reglas de arquitectura ya definidas, o si falta información para decidir (ej. qué campo pertenece a qué agregado), pregunta antes de asumir. No rediseñes silenciosamente decisiones ya tomadas en `architecture` o `hospital-domain`.
