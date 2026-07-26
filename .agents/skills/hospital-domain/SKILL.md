---
name: hospital-domain
description: Usar al crear o modificar cualquier módulo de negocio (Pacientes, Médicos, Agenda, Historia Clínica, Facturación, Farmacia), o al decidir a qué bounded context pertenece un concepto, entidad o regla de negocio. Consulta este skill antes de nombrar clases, campos o casos de uso del dominio.
---

# Dominio: Sistema de Gestión Clínica/Hospitalaria

## Cómo se entendió el negocio

Una clínica u hospital gestiona el ciclo de atención de un paciente: desde que se agenda una cita,
pasa por la consulta médica (que genera historia clínica), hasta la facturación del servicio y,
si aplica, la dispensación de medicamentos por farmacia. Cada uno de estos pasos es manejado por
un equipo/responsable distinto en la vida real (recepción, médicos, facturación, farmacia), lo cual
es la señal natural para separarlos en bounded contexts independientes: cada uno tiene su propio
lenguaje y sus propias reglas, y se comunican entre sí mediante eventos, no compartiendo entidades.

## Bounded Contexts

### 1. Pacientes
Responsable de la identidad y datos demográficos de la persona atendida.
- **Conceptos clave:** Paciente, HistorialDeContacto, DatosDeSeguro (si aplica).
- **No le pertenece:** el historial médico (eso es de Historia Clínica), ni las citas (eso es de Agenda).

### 2. Médicos
Responsable de la identidad profesional y disponibilidad general del personal médico.
- **Conceptos clave:** Médico, Especialidad, HorarioDeAtención.

### 3. Agenda
Responsable de la programación de citas entre Paciente y Médico.
- **Conceptos clave:** Cita, Turno, EstadoDeCita (Solicitada, Confirmada, Cancelada, Atendida).
- **Evento clave que emite:** `CitaConfirmada` / `CitaAtendida` — consumido por Facturación.

### 4. Historia Clínica
Responsable del registro médico del paciente: diagnósticos, notas de evolución, recetas.
Es el contexto más sensible del sistema — requiere trazabilidad completa e inmutable de todo
cambio, por eso es el único que usa Event Sourcing (ver skill `event-sourcing`).
- **Conceptos clave:** HistoriaClinica (Aggregate Root), EntradaClinica, Diagnostico, Receta.

### 5. Facturación
Responsable de generar y gestionar el cobro de los servicios prestados.
- **Conceptos clave:** Factura, ItemDeFactura, EstadoDePago.
- **Se activa mediante:** el evento `CitaAtendida` emitido por Agenda (no se acopla directo a Agenda).

### 6. Farmacia
Responsable de la dispensación de medicamentos recetados.
- **Conceptos clave:** Medicamento, Inventario, Dispensacion.
- **Se activa mediante:** un evento emitido por Historia Clínica cuando se registra una receta.

## Campos por entidad (referencia oficial — no inventar campos adicionales)

El alcance de este proyecto es intencionalmente monolítico y acotado (no es un sistema de
producción real). Usa exactamente estos campos salvo indicación explícita de agregar algo:

**Paciente:** id, nombre, numeroDocumento (VO), fechaNacimiento, tipoAfiliacion
(enum: CONTRIBUTIVO/SUBSIDIADO/PARTICULAR), telefono (opcional), direccion (VO, opcional).

**Medico:** id, nombre, numeroDocumento (VO), especialidad, numeroRegistroMedico.

**Cita (Agenda):** id, pacienteId, medicoId, rangoHorario (VO), estado (enum EstadoDeCita),
motivoConsulta (opcional). Referencia a paciente/médico por id, nunca por objeto completo.

**HistoriaClinica:** id, pacienteId, entradas (EntradaClinica[], reconstruidas desde eventos).

**EntradaClinica (entidad hija de HistoriaClinica):** id, fecha, medicoId, diagnostico, notas,
receta (string o null; si no es null, dispara evento hacia Farmacia).

**Factura (Facturación):** id, citaId, pacienteId, items (ItemDeFactura[]), total (VO Dinero),
estadoDePago (enum: PENDIENTE/PAGADA/ANULADA).

**Dispensacion (Farmacia, alcance mínimo):** id, entradaClinicaId, medicamento, cantidad.
No modelar inventario complejo — está fuera del alcance acordado.

## Regla de comunicación entre contextos

Ningún bounded context accede directamente a las entidades de otro. Toda comunicación entre
contextos ocurre a través de Eventos de Dominio (ver skill `domain-events`). Esto es intencional:
permite evaluar de forma aislada cada módulo y es la base para justificar el uso de Eventos de
Dominio como patrón (no es un patrón "de adorno", resuelve un problema real de acoplamiento aquí).
