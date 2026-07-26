---
name: decision-log
description: Usar SIEMPRE que se tome una decisión de diseño no trivial durante la implementación — elegir un patrón, descartar uno, definir un bounded context, decidir si algo es Entity o Value Object, resolver una ambigüedad del dominio. Registra la decisión aquí antes de continuar con el siguiente paso. No esperes a que el usuario lo pida.
---

# Bitácora de decisiones (Decision Log)

## Para qué existe

Al final del proyecto hay que responder un Cuestionario: cómo se entendió el negocio, qué
bounded contexts, qué aggregate roots, qué entidades, qué value objects, qué eventos de
dominio, qué patrones se usaron y cuáles se descartaron. Este archivo se llena **en el momento**
en que se toma cada decisión, no se reconstruye de memoria al final.

## Cuándo registrar una entrada (proactivamente, sin que el usuario lo pida)

- Al definir un nuevo bounded context o cambiar su alcance.
- Al decidir que algo es Aggregate Root, Entity o Value Object.
- Al elegir aplicar (o no aplicar) uno de los patrones de la lista aprobada
  (ver skill `architecture`).
- Al resolver una ambigüedad del dominio que no estaba explícita en los requerimientos.
- Al descartar una alternativa de diseño que se consideró pero no se implementó.

## Formato de cada entrada

```markdown
### [Fecha] — Título corto de la decisión

**Contexto:** qué problema o pregunta motivó la decisión.
**Decisión:** qué se decidió.
**Justificación:** por qué, en 1-3 líneas.
**Alternativas descartadas:** (si aplica) qué otra opción se consideró y por qué no se usó.
```

## Ejemplo de entradas reales de este proyecto (semilla inicial)

```markdown
### Bounded contexts definidos

**Contexto:** la prueba pide un sistema de clínica/hospital con Pacientes, Médicos, Agenda,
Historia Clínica, Facturación y Farmacia como áreas funcionales.
**Decisión:** cada una se modela como un bounded context independiente, comunicados solo por
eventos de dominio.
**Justificación:** en el negocio real cada área tiene un responsable distinto y su propio
lenguaje; modelarlas juntas generaría un modelo anémico compartido y acoplamiento innecesario.

---

### Event Sourcing solo en Historia Clínica

**Contexto:** la lista de patrones permitía Event Sourcing "para auditorías", sin exigir su uso.
**Decisión:** se aplica únicamente al agregado HistoriaClinica.
**Justificación:** es el único contexto con requisito real de trazabilidad completa e inmutable.
Aplicarlo en Paciente o Cita sería complejidad sin un problema que resolver.
**Alternativas descartadas:** aplicar Event Sourcing a todos los agregados por consistencia —
descartado por sobre-ingeniería sin justificación de negocio.

---

### Outbox y Saga descartados

**Contexto:** la lista de patrones opcionales incluía Outbox, Saga y Sub/Pub.
**Decisión:** no se implementan.
**Justificación:** Outbox resuelve entrega garantizada hacia sistemas externos (no aplica en un
monolito con eventos in-process); Saga resuelve transacciones distribuidas multi-paso (los flujos
de este proyecto son de un solo paso: evento → reacción); Sub/Pub ya está cubierto por Eventos
de Dominio + EventEmitter2 de NestJS.
```

## Ubicación del archivo vivo

El agente debe mantener y crecer un archivo `docs/decision-log.md` en la raíz del proyecto
(no dentro de `.agents/skills/`, ya que ese es contenido del producto, no una instrucción para
el agente). Este `SKILL.md` define el formato; `docs/decision-log.md` es donde se acumulan las
entradas reales a medida que se construye el sistema.
