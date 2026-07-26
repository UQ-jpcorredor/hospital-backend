# Decision Log — Sistema de Gestión Clínica/Hospitalaria

> Este archivo se actualiza durante toda la implementación. Ver skill `decision-log` para el
> formato y el criterio de cuándo agregar una entrada. Las entradas de abajo son la semilla
> inicial (decisiones tomadas en la fase de planificación); el agente debe seguir agregando
> entradas nuevas a medida que construye cada módulo.

### Bounded contexts definidos

**Contexto:** la prueba pide un sistema de clínica/hospital con Pacientes, Médicos, Agenda,
Historia Clínica, Facturación y Farmacia como áreas funcionales.
**Decisión:** cada una se modela como un bounded context independiente, comunicados solo por
eventos de dominio.
**Justificación:** en el negocio real cada área tiene un responsable distinto y su propio
lenguaje; modelarlas juntas generaría un modelo anémico compartido y acoplamiento innecesario.

---

### Ubiquitous Language en español para el dominio

**Contexto:** decidir el idioma de nombres de clases/entidades del modelo de dominio.
**Decisión:** entidades, value objects, aggregate roots y eventos de dominio se nombran en
español; la capa técnica (patrones, carpetas de capas) se nombra en inglés.
**Justificación:** el negocio se habla en español (Colombia); traducir el modelo a inglés
introduciría una traducción artificial que no existe en el lenguaje real de los expertos del
dominio, violando el principio de Ubiquitous Language de DDD.

---

### Patrones obligatorios y elegidos

**Decisión:** DDD + SOLID (obligatorios por la prueba) + Arquitectura Hexagonal + Repository +
Eventos de Dominio, aplicados a todos los bounded contexts.
**Justificación:** Hexagonal es el complemento natural de DDD (aísla el dominio de la
infraestructura); Repository es el adaptador de persistencia que exige Hexagonal; Eventos de
Dominio resuelven la comunicación entre bounded contexts sin acoplarlos directamente.

---

### Event Sourcing solo en Historia Clínica

**Contexto:** la lista de patrones permitía Event Sourcing "para auditorías", sin exigir su uso
en todos lados.
**Decisión:** se aplica únicamente al agregado HistoriaClinica.
**Justificación:** es el único contexto con requisito real de trazabilidad completa e inmutable
sobre cada cambio (diagnósticos, notas, recetas). Aplicarlo en Paciente o Cita sería complejidad
sin un problema de negocio que resolver.
**Alternativas descartadas:** aplicar Event Sourcing a todos los agregados "por consistencia" —
descartado por sobre-ingeniería sin justificación de negocio.

---

### Outbox, Saga y Sub/Pub descartados

**Contexto:** la lista de patrones opcionales incluía estos tres.
**Decisión:** no se implementan en este proyecto.
**Justificación:**
- *Outbox* resuelve entrega garantizada de eventos hacia sistemas externos (colas, mensajería
  real); aquí los eventos se consumen dentro del mismo proceso, ese riesgo no está presente.
- *Saga* resuelve transacciones distribuidas multi-paso con compensación; los flujos de este
  proyecto son de un solo paso (evento → reacción), no requieren ese nivel de coordinación.
- *Sub/Pub* como patrón aparte ya está cubierto por Eventos de Dominio + `EventEmitter2` de
  NestJS; añadirlo sería duplicar el mismo mecanismo con otro nombre.

---

### Priorización de módulos por restricción de tiempo

**Contexto:** entrega el lunes, 6 bounded contexts a implementar con calidad.
**Decisión:** profundidad completa en Historia Clínica, Agenda y Facturación (demuestran el
flujo completo agregado → evento → reacción); CRUD sólido con la misma arquitectura en
Pacientes y Médicos; alcance mínimo consistente en Farmacia (solo como suscriptor de evento).
**Justificación:** priorizar profundidad real de los patrones en menos módulos aporta más valor
evaluativo que aplicarlos superficialmente en los seis.
