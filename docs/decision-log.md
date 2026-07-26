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

---

### 2026-07-26 — Transiciones de estado como métodos explícitos en Cita, no setEstado()

**Contexto:** al implementar el Aggregate Root Cita, decidir cómo modelar las transiciones
de estado del ciclo de vida (SOLICITADA → CONFIRMADA → ATENDIDA / CANCELADA).
**Decisión:** cada transición es un método propio (`confirmar()`, `cancelar()`,
`marcarComoAtendida()`) que valida la invariante de estado antes de cambiar y acumula su
evento correspondiente. No existe un método `setEstado()` genérico.
**Justificación:** un `setEstado(nuevoEstado)` genérico traslada la responsabilidad de validar
las transiciones válidas al llamador (caso de uso o controlador), violando el principio de
que las invariantes de negocio viven en el Aggregate Root. Cada método es el único lugar donde
se permite esa transición y hace imposible llegar a un estado inválido desde el exterior.

---

### 2026-07-26 — Eventos publicados por el caso de uso usando constructor.name

**Contexto:** decidir la convención para nombrar el evento al publicarlo al EventBus.
**Decisión:** se usa `evento.constructor.name` como nombre del evento (ej. `"CitaConfirmada"`),
en lugar de una propiedad estática `NOMBRE = 'cita.confirmada'` como en PacienteRegistrado.
**Justificación:** el skill `domain-events` muestra explícitamente este patrón:
`this.eventBus.emit(evento.constructor.name, evento)`. Simplifica la definición de cada clase
de evento (sin propiedad estática adicional) y es suficiente para el bus in-process. Los
listeners usan `@OnEvent('CitaConfirmada')`, que es igualmente legible.

---

### 2026-07-26 — RangoHorario persistido como dos columnas timestamptz

**Contexto:** al diseñar CitaOrmEntity, decidir cómo persistir el Value Object RangoHorario.
**Decisión:** se persisten como `rango_inicio` y `rango_fin` (tipo `timestamptz`) en la misma
tabla `citas`. El Mapper reconstituye el VO en reconstrucción.
**Justificación:** igual que Direccion en Paciente — no hay consultas complejas sobre el rango
que justifiquen una tabla separada. `timestamptz` incluye zona horaria, lo que evita bugs de
conversión para una app hospitalaria que puede atender pacientes en distintas zonas horarias.

---

### 2026-07-26 — Transiciones de estado expuestas como PATCH /:id/accion

**Contexto:** al diseñar los endpoints del controlador de Citas, decidir cómo exponer las
transiciones de estado (confirmar, cancelar, atender).
**Decisión:** `PATCH /citas/:id/confirmar`, `PATCH /citas/:id/cancelar`,
`PATCH /citas/:id/atender`. Sin body — la acción es la URL.
**Justificación:** el skill `api-guidelines` establece esta convención: "PATCH /citas/:id/confirmar
para una transición de estado explícita del agregado". Un `PATCH /citas/:id` genérico con
`{ "estado": "CONFIRMADA" }` en el body trasladaría la lógica de transición al DTO/controlador
y volvería a ser equivalente a un `setEstado()` genérico.

---

### 2026-07-26 — Validación de solapamiento por rango, no por coincidencia exacta

**Contexto:** al implementar la regla de negocio "el médico/paciente no puede tener dos citas
que se crucen en el tiempo", decidir qué condición usar: ¿solapamiento de intervalos o
coincidencia exacta de horario?
**Decisión:** se usa **solapamiento de rangos**: dos citas se consideran en conflicto si
`A.inicio < B.fin AND B.inicio < A.fin`. Una cita de 9:00-10:00 bloquea cualquier intento de
agendar entre 8:30-9:30, 9:15-9:45 o 9:45-10:30.
**Justificación:** coincidencia exacta solo detectaría citas con el mismo inicio Y fin exactos,
lo que permitiría agendar `9:30-10:30` cuando existe `9:00-10:00` — un médico atendiendo dos
pacientes en paralelo. Eso viola el negocio. El solapamiento de intervalos es la condición
matemáticamente correcta para "dos rangos se cruzan en el tiempo".
**Alternativas descartadas:** coincidencia exacta de horario — descartada por ser insuficiente
y permitir situaciones imposibles en la vida real.

---

### 2026-07-26 — Solo citas activas participan en la verificación de solapamiento

**Contexto:** al implementar la consulta de solapamiento, decidir qué estados de cita se
consideran "bloqueantes".
**Decisión:** solo SOLICITADA y CONFIRMADA bloquean un horario. CANCELADA y ATENDIDA no.
**Justificación:** una cita CANCELADA ya no tiene efecto en el calendario del médico/paciente.
Una cita ATENDIDA corresponde a un horario pasado y no bloquea futuros agendamientos.
Incluirlas generaría falsos positivos que impedirían re-usar horarios de citas ya resueltas.

---

### 2026-07-26 — Validación de solapamiento en el caso de uso, no en el agregado

**Contexto:** decidir dónde implementar las verificaciones de disponibilidad de médico y paciente.
**Decisión:** las validaciones viven en `SolicitarCitaUseCase`, no dentro del agregado `Cita`.
**Justificación:** el agregado Cita solo conoce sus propios datos (su id, pacienteId, medicoId,
rangoHorario). No tiene acceso al repositorio ni puede consultar otras citas existentes. Poner
esta lógica dentro del agregado requeriría pasarle el repositorio como parámetro, rompiendo
el principio de que el dominio no depende de infraestructura (Hexagonal). El caso de uso es
el coordinador correcto: tiene acceso al repositorio a través del puerto y puede hacer la
consulta antes de invocar el factory method del agregado.
**Alternativas descartadas:** mover la consulta al agregado via un "domain service" — descartado
por añadir complejidad innecesaria; el caso de uso ya cumple ese rol de orquestación.

---

### 2026-07-26 — Event Sourcing solo para HistoriaClinica, no para otros agregados

**Contexto:** al implementar Historia Clínica, decidir si aplicar Event Sourcing a todos los
agregados "por consistencia".
**Decisión:** Event Sourcing se aplica EXCLUSIVAMENTE a HistoriaClinica.
**Justificación:** el skill `event-sourcing` lo establece explícitamente. Una historia clínica
necesita un registro inmutable y auditable de cada cambio (regulatorio y clínico). Los demás
agregados (Paciente, Medico, Cita, Factura) no tienen ese requisito — aplicarles Event Sourcing
añadiría complejidad injustificada sin resolver un problema real.

---

### 2026-07-26 — HistoriaClinica no extiende AggregateRoot

**Contexto:** al implementar el agregado HistoriaClinica, decidir si reutilizar AggregateRoot
del shared kernel (que tiene `liberarEventos()`).
**Decisión:** HistoriaClinica NO extiende AggregateRoot. Tiene su propio mecanismo:
`eventosPendientes` y `liberarEventosPendientes()`.
**Justificación:** el mecanismo de Event Sourcing requiere distinguir entre eventos de
reconstrucción (`esNuevo = false`) y eventos nuevos (`esNuevo = true`), a través del método
central `aplicar()`. Esta semántica no existe en AggregateRoot, que solo acumula eventos
nuevos. Compartir la clase base introduciría confusión sobre qué significa "liberar eventos"
en un contexto de Event Sourcing. El método se nombra `liberarEventosPendientes()` para
diferenciarlo explícitamente de `liberarEventos()` del AggregateRoot convencional.

---

### 2026-07-26 — historiaClinicaId = pacienteId (id determinista)

**Contexto:** al buscar la historia clínica de un paciente, decidir si buscar por pacienteId
(campo adicional) o por historiaClinicaId (PK del stream).
**Decisión:** el `historiaClinicaId` se genera como UUID aleatorio al crear la historia, pero
el caso de uso `AbrirHistoriaClinicaUseCase` usa `pacienteId` como clave para buscar el stream
existente. En el Event Store se busca por `agregado_id = historiaClinicaId`.
**Justificación:** dentro del alcance de esta prueba, cada paciente tiene una sola historia
clínica. El id de la historia queda registrado en el primer evento `HistoriaClinicaCreada`
del stream. Para simplificar, el controlador expone el `historiaClinicaId` en la respuesta de
apertura y los endpoints siguientes usan ese id directamente.

---

### 2026-07-26 — Event Store simple con tabla JSON (sin EventStoreDB)

**Contexto:** al implementar la persistencia del stream de eventos, decidir qué Event Store usar.
**Decisión:** tabla PostgreSQL `eventos_historia_clinica` con columna `payload jsonb`.
**Justificación:** el skill `event-sourcing` establece explícitamente: "una tabla JSON es
suficiente y honesta dado el tiempo disponible". EventStoreDB u otras soluciones especializadas
añadirían complejidad de infraestructura (nuevo servidor, nuevo driver) sin aportar valor
demostrativo adicional para la prueba.

---

### 2026-07-26 — Serializador explícito de eventos (no JSON.stringify genérico)

**Contexto:** al persistir el payload del evento en la columna JSONB, decidir entre serializar
con `JSON.stringify` genérico o con un serializador explícito por tipo de evento.
**Decisión:** se usa `HistoriaClinicaEventSerializer` con `switch/case` explícito por tipo.
**Justificación:** `JSON.stringify` de una clase TypeScript no preserva el nombre de la clase
ni garantiza que los tipos de fecha se serialicen como ISO strings. La deserialización genérica
requeriría reflexión o decoradores. Un serializador explícito es simple, testeable y hace obvio
qué se persiste y cómo se reconstituye — sin magia ni dependencias adicionales.

---

### 2026-07-26 — Factura generada por Domain Event, no por endpoint POST

**Contexto:** al diseñar la API de Facturación, decidir si exponer un `POST /facturas`
o generar la factura automáticamente en respuesta a un evento.
**Decisión:** no existe `POST /facturas`. Las facturas se crean exclusivamente a través del
listener `GenerarFacturaAlAtenderCitaListener` que reacciona a `CitaAtendida`.
**Justificación:** el skill `domain-events` establece que cuando algo relevante ocurre en un
agregado, se emite un evento y otros contextos reaccionan. Permitir un `POST /facturas` directo
introduciría un canal paralelo que podría generar facturas sin cita asociada, violando la
invariante de negocio "toda factura nace de una cita atendida".

---

### 2026-07-26 — Tarifa fija en el listener (150.000 COP)

**Contexto:** al generar la factura desde `CitaAtendida`, decidir cómo calcular el monto total.
**Decisión:** se usa una tarifa fija de 150.000 COP como constante del listener.
**Justificación:** no existe un módulo de tarifas ni una tabla de tarifas en el alcance de
esta prueba. Hardcodear la tarifa como constante nombrada (`TARIFA_CONSULTA_COP`) hace
explícita la intención y facilita el reemplazo futuro por una consulta a una tabla de tarifas.
**Alternativas descartadas:** pasar el monto desde Agenda en el evento — descartado porque
Agenda no tiene responsabilidad sobre precios; calcular desde una tabla de tarifas — descartado
por estar fuera del alcance de la prueba.

---

### 2026-07-26 — Importación de CitaAtendida desde agenda/domain en el listener

**Contexto:** el listener de Facturación necesita conocer la forma del evento `CitaAtendida`
de Agenda para tiparlo correctamente.
**Decisión:** se importa `CitaAtendida` directamente desde
`agenda/domain/events/cita-atendida.event.ts` en el listener.
**Justificación:** el skill `domain-events` establece que "la única conexión permitida entre
BCs es el nombre del evento y su forma de datos". Importar la clase del evento es la forma más
directa de compartir ese contrato en TypeScript. La alternativa (definir un tipo equivalente
en Facturación) sería código duplicado que podría divergir. El evento es el contrato — importar
la clase que lo define es la práctica estándar en proyectos NestJS + EventEmitter2.

---

### 2026-07-26 — Dinero persistido como dos columnas planas (monto + moneda)

**Contexto:** al diseñar FacturaOrmEntity, decidir cómo persistir el VO Dinero.
**Decisión:** dos columnas planas: `total_monto` (decimal 12,2) y `total_moneda` (varchar 3).
**Justificación:** misma estrategia que Direccion en Paciente y RangoHorario en Cita. No hay
consultas complejas sobre el VO que justifiquen una tabla separada. El Mapper reconstituye el
VO en la lectura. `decimal(12,2)` evita errores de punto flotante en montos monetarios.

---

### 2026-07-26 — No hay endpoint POST /facturas (controlador de solo lectura + pagar)

**Contexto:** diseñar la API REST de Facturación.
**Decisión:** `GET /facturas`, `GET /facturas/:id`, `PATCH /facturas/:id/pagar`.
Sin `POST /facturas` ni `DELETE`.
**Justificación:** la creación de facturas es responsabilidad del sistema (via evento), no del
usuario. Exponer un POST permitiría crear facturas sin cita, violando la invariante de negocio.
El pago usa `PATCH /:id/pagar` siguiendo la misma convención de transición de estado que Agenda.

---

### 2026-07-26 — Alcance mínimo en Farmacia (sin inventario)

**Contexto:** al implementar el bounded context Farmacia, decidir el alcance del modelo de dominio.
**Decisión:** el modelo consta únicamente del agregado `Dispensacion`. No hay entidades para
Medicamentos, Inventario ni Lotes.
**Justificación:** el skill `hospital-domain` establece explícitamente: "No se maneja inventario
de medicamentos en esta prueba, solo el registro de la dispensación". Modeler el inventario
añadiría una complejidad enorme (lotes, fechas de caducidad, unidades de medida, stock mínimo)
que está completamente fuera del alcance acordado.

---

### 2026-07-26 — Dispensación generada por evento de Historia Clínica

**Contexto:** decidir cómo se entera Farmacia de que un médico prescribió una receta.
**Decisión:** Farmacia escucha el evento `EntradaClinicaAgregada` emitido por Historia Clínica.
Si el evento incluye una `receta` (no nula), el listener `RegistrarDispensacionAlRecibirRecetaListener`
crea automáticamente una `Dispensacion` en estado PENDIENTE.
**Justificación:** igual que en Facturación, este diseño mantiene los bounded contexts
desacoplados. Historia Clínica no llama a una API de Farmacia, simplemente anuncia al bus que
una nueva entrada clínica fue registrada (incluyendo su contenido). Farmacia decide autónomamente
si reacciona o no. Este diseño respeta la regla del skill `architecture` sobre comunicación
entre módulos basada en eventos.

