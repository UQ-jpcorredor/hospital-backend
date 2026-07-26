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

---

### 2026-07-26 — Paciente como Aggregate Root simple (sin entidades hijas)

**Contexto:** al modelar el bounded context Pacientes, decidir si Paciente tiene entidades hijas
o si es un agregado plano.
**Decisión:** Paciente es un Aggregate Root sin entidades hijas. Todos sus atributos son
escalares o Value Objects (`NumeroDocumento`, `Direccion`).
**Justificación:** el scope del contexto Pacientes es exclusivamente identidad y datos
demográficos. El historial médico pertenece a Historia Clínica y las citas a Agenda. No hay
ningún concepto que requiera su propia identidad dentro de Paciente en el alcance acordado.
**Alternativas descartadas:** modelar `HistorialDeContacto` como entidad hija — descartado
porque en el alcance actual el teléfono y la dirección son atributos simples, no una colección
con ciclo de vida propio.

---

### 2026-07-26 — NumeroDocumento y Direccion como Value Objects

**Contexto:** decidir si `numeroDocumento` y `direccion` de Paciente son campos primitivos o
Value Objects.
**Decisión:** ambos se modelan como Value Objects inmutables.
**Justificación:**
- `NumeroDocumento` encapsula la regla de validación (6-10 dígitos) y garantiza que un número
  inválido no pueda existir en el sistema — si fuera un `string` crudo, la validación quedaría
  dispersa o dependería del DTO de entrada.
- `Direccion` agrupa dos campos coherentes (calle + ciudad) y su igualdad es estructural (dos
  direcciones con los mismos valores son la misma dirección). Al ser un VO, queda inmutable y
  autocontenido.

---

### 2026-07-26 — Direccion desnormalizada como columnas planas en la tabla pacientes

**Contexto:** al diseñar `PacienteOrmEntity`, decidir cómo persistir el Value Object `Direccion`
(que tiene dos campos: calle y ciudad).
**Decisión:** se persisten como dos columnas nullable (`direccion_calle`, `direccion_ciudad`)
en la misma tabla `pacientes`, sin crear una tabla separada.
**Justificación:** el alcance de la prueba no exige consultas por dirección ni relaciones
cruzadas sobre este dato. Una tabla adicional o `@Embedded` añadiría complejidad sin beneficio
real. El Mapper reconstituye el VO correctamente.
**Alternativas descartadas:** tabla `direcciones` con FK — descartada por sobre-ingeniería;
`@Embedded` de TypeORM — descartado porque introduce dependencia de TypeORM en el modelo
de persistencia que complica el Mapper sin ventaja.

---

### 2026-07-26 — listar() incluido en PacienteRepositoryPort

**Contexto:** decidir si el puerto de repositorio debe exponer un método `listar()` sin filtros.
**Decisión:** se incluye `listar()` en la interfaz del puerto.
**Justificación:** el alcance de la prueba no exige paginación ni filtros complejos, y el
endpoint `GET /pacientes` es un requisito básico esperado. Si el sistema creciera, `listar()`
sería el punto de extensión para añadir parámetros de paginación.
**Alternativas descartadas:** exponer solo `buscarPorId()` y `buscarPorDocumento()` — descartado
porque dejaría sin implementar el endpoint de listado.

---

### 2026-07-26 — DomainExceptionFilter en el controlador, no como filtro global de app

**Contexto:** al implementar el manejo de errores de dominio, decidir si el filtro se registra
globalmente en `main.ts` o a nivel del controlador con `@UseFilters`.
**Decisión:** se aplica con `@UseFilters(DomainExceptionFilter)` en el controlador de Pacientes.
**Justificación:** cada bounded context tiene sus propios errores de dominio. Centralizar un
único filtro global obligaría a que conozca los errores de todos los contextos, acoplando la
infraestructura HTTP entre contextos. Aplicarlo por controlador mantiene el aislamiento. Cuando
se implementen más bounded contexts, cada controlador tendrá su propio `@UseFilters` o se
creará un filtro compartido solo cuando la lista de errores lo justifique.

---

### 2026-07-26 — liberarEventos() en AggregateRoot (renombrado de retirarEventos)

**Contexto:** nombrar el método que retorna y limpia los eventos pendientes del agregado.
**Decisión:** el método se llama `liberarEventos()`.
**Justificación:** el nombre fue refinado por el usuario para mantener consistencia semántica
con el resto del lenguaje ubicuo del proyecto. "Liberar" transmite mejor la acción de
desencolar y entregar eventos para su publicación.

---

### 2026-07-26 — NumeroDocumento duplicado en Médicos, no compartido desde shared/

**Contexto:** al implementar el bounded context Médicos, decidir si reutilizar el VO
`NumeroDocumento` de `pacientes/domain/value-objects/` o crear uno propio.
**Decisión:** cada bounded context tiene su propia copia del VO `NumeroDocumento`.
**Justificación:** el skill `project-structure` establece que `shared/` solo debe contener
"lo mínimo verdaderamente transversal" (errores base y el bus de eventos). Un VO de negocio
no es infraestructura compartida — podría evolucionar de forma distinta en cada contexto
(ej. en Médicos podría requerir formato de matrícula profesional en el futuro). Duplicarlo
mantiene el aislamiento de bounded contexts y evita acoplamiento a través de shared/.

---

### 2026-07-26 — especialidad y numeroRegistroMedico como strings, no como VOs

**Contexto:** decidir si `especialidad` y `numeroRegistroMedico` de Médico deben modelarse
como Value Objects.
**Decisión:** se modelan como `string` simples.
**Justificación:** el skill `hospital-domain` solo marca `numeroDocumento` explícitamente
como VO. `especialidad` es texto libre sin formato validable en el dominio actual.
`numeroRegistroMedico` tiene una validación mínima (no vacío, longitud) que se aplica en
el factory method del agregado — no justifica la complejidad de un VO separado en el alcance
de esta prueba.
**Alternativas descartadas:** modelar `Especialidad` como enum — descartado porque el dominio
no definió una lista cerrada de especialidades válidas.


