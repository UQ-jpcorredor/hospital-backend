# Flujo del sistema por Bounded Context

> Documento de referencia rápida — consolida las decisiones tomadas durante el planning.
> Útil para responder el Cuestionario y para explicar el sistema en la sustentación.

---

## 1. Pacientes

**Campos:** `id`, `nombre`, `numeroDocumento` (VO), `fechaNacimiento`, `tipoAfiliacion`
(enum: `CONTRIBUTIVO`/`SUBSIDIADO`/`PARTICULAR`), `telefono?`, `direccion?` (VO)

**Acciones (casos de uso):**
- `RegistrarPaciente` — crea el agregado, dispara evento
- `BuscarPaciente` — por id
- `ListarPacientes` — sin paginación (alcance de prueba)

**Validaciones:**
- `numeroDocumento` no puede repetirse → `PacienteYaRegistradoError` (409)
- `NumeroDocumento` (VO) valida formato internamente (6-10 dígitos) al construirse

**Eventos que emite:** `PacienteRegistrado`
**Eventos que consume:** ninguno (es el punto de partida del flujo)

---

## 2. Médicos

**Campos:** `id`, `nombre`, `numeroDocumento` (VO), `especialidad`, `numeroRegistroMedico`

**Acciones:** `RegistrarMedico`, `BuscarMedico`, `ListarMedicos`

**Validaciones:**
- `numeroDocumento` no puede repetirse
- `numeroRegistroMedico` no puede repetirse (dos médicos no comparten tarjeta profesional)

**Eventos que emite:** `MedicoRegistrado`
**Eventos que consume:** ninguno

---

## 3. Agenda (agregado `Cita`)

**Campos:** `id`, `pacienteId`, `medicoId`, `rangoHorario` (VO), `estado` (enum
`SOLICITADA`/`CONFIRMADA`/`CANCELADA`/`ATENDIDA`), `motivoConsulta?`

**Acciones:**
- `AgendarCita` (solicitar) — valida disponibilidad antes de crear
- `ConfirmarCita`
- `CancelarCita`
- `MarcarComoAtendida`

**Validaciones:**
- *Dentro del agregado* (invariantes de un solo objeto): las transiciones de estado son
  válidas solo desde el estado correcto (ej. no se puede confirmar una cita cancelada)
- *Fuera del agregado, en el caso de uso* (invariante que cruza agregados): al agendar,
  no puede existir solapamiento de horario para el mismo `medicoId` ni para el mismo
  `pacienteId` → `MedicoNoDisponibleError` / `PacienteYaTieneCitaError` (409)

**Eventos que emite:** `CitaSolicitada`, `CitaConfirmada`, `CitaCancelada`, `CitaAtendida`
**Eventos que consume:** ninguno

---

## 4. Historia Clínica (Event Sourcing — exclusivo de este contexto)

**Campos `HistoriaClinica`:** `id`, `pacienteId`, `entradas[]` (reconstruidas desde eventos)
**Campos `EntradaClinica`** (entidad hija): `id`, `fecha`, `medicoId`, `diagnostico`, `notas`,
`receta?` (string o null)

**Acciones:**
- `CrearHistoriaClinica` — una por paciente, normalmente en su primera consulta
- `AgregarEntradaClinica` — aplica el evento, reconstruye estado

**Validaciones:**
- No se puede agregar una entrada a una historia clínica que no existe (debe crearse primero)
- El agregado se reconstruye aplicando su stream de eventos en orden (`desdeEventos()`)

**Eventos que emite:** `HistoriaClinicaCreada`, `EntradaClinicaAgregada`, y si la entrada
incluye `receta` no nula → `RecetaRegistrada`
**Eventos que consume:** ninguno

---

## 5. Facturación

**Campos:** `id`, `citaId`, `pacienteId`, `items[]` (`ItemDeFactura`), `total` (VO `Dinero`),
`estadoDePago` (enum `PENDIENTE`/`PAGADA`/`ANULADA`)

**Acciones:**
- `GenerarFactura` — se dispara automáticamente al reaccionar a `CitaConfirmada`
- `PagarFactura`
- `AnularFactura`

**Validaciones:**
- No generar una factura duplicada para la misma `citaId` (idempotencia del listener)
- Transiciones de `estadoDePago` válidas (no pagar una factura ya anulada, etc.)

**Eventos que consume:** `CitaConfirmada` (de Agenda) → dispara `GenerarFactura`
**Eventos que emite:** `FacturaGenerada`, `FacturaPagada`

> **Nota de decisión:** la factura se genera al **confirmar** la cita, no al atenderla —
> refleja pago anticipado a la consulta, sin acoplar Agenda a Facturación mediante consulta
> directa entre contextos (ver entrada correspondiente en `decision-log.md`).

---

## 6. Farmacia (alcance mínimo)

**Campos `Dispensacion`:** `id`, `entradaClinicaId`, `medicamento`, `cantidad`

**Acciones:** `DispensarMedicamento` — se dispara al reaccionar a `RecetaRegistrada`

**Validaciones:** mínimas, sin manejo de inventario (fuera del alcance acordado)

**Eventos que consume:** `RecetaRegistrada` (de Historia Clínica)
**Eventos que emite:** ninguno (punto final del flujo)

---

## Flujo de ejemplo end-to-end

**1. Se crea un paciente**
`POST /pacientes` → `RegistrarPacienteUseCase` valida que el documento no exista →
`Paciente.crear()` genera el agregado → se persiste → se emite `PacienteRegistrado`.

**2. Se agenda una cita para ese paciente**
`POST /citas` → `AgendarCitaUseCase` valida que no haya solapamiento de horario ni para el
médico ni para el paciente → `Cita.solicitar()` crea el agregado en estado `SOLICITADA` →
se emite `CitaSolicitada`.

**3. Se confirma la cita**
`PATCH /citas/:id/confirmar` → `Cita.confirmar()` valida que estaba `SOLICITADA` → cambia a
`CONFIRMADA` → se emite `CitaConfirmada`.

**4. Facturación reacciona automáticamente**
Un listener en Facturación escucha `CitaConfirmada` → `GenerarFacturaUseCase` crea una
`Factura` en estado `PENDIENTE` con el total correspondiente → se emite `FacturaGenerada`.
*(Facturación nunca importó nada de Agenda — solo reaccionó al nombre del evento)*

**5. Llega el día de la consulta, se atiende**
`PATCH /citas/:id/atender` → `Cita.marcarComoAtendida()` valida que estaba `CONFIRMADA` →
cambia a `ATENDIDA` → se emite `CitaAtendida`.

**6. El médico registra la consulta en Historia Clínica**
`POST /historias-clinicas/:pacienteId/entradas` → `AgregarEntradaClinicaUseCase` aplica el
evento `EntradaClinicaAgregada` sobre el agregado `HistoriaClinica` (reconstruido desde su
stream de eventos) → si la entrada incluye una receta, se emite además `RecetaRegistrada`.

**7. Farmacia reacciona automáticamente**
Un listener en Farmacia escucha `RecetaRegistrada` → crea una `Dispensacion` simple con el
medicamento y la cantidad. *(Farmacia nunca importó nada de Historia Clínica)*

**Resultado:** 6 bounded contexts, cada uno con su propio agregado y sus propias reglas,
conectados únicamente por el nombre y la forma de 6 eventos de dominio — ninguno conoce
directamente al otro.
