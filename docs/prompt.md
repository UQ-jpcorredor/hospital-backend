# Hoja de ruta — Prompts para Antigravity (uso personal)
 
> Este documento es para ti, no para el agente. Es el orden en que le vas a ir pidiendo cosas,
> con qué revisar después de cada paso y cuándo hacer commit en git.
 
## Regla general para cada paso
 
1. Copia el prompt sugerido (ajústalo si algo no aplica).
2. Espera la respuesta completa de Antigravity.
3. Revisa con el checklist manual (abajo, sección final) antes de seguir.
4. Si está bien → `git add . && git commit -m "mensaje"` (mensaje sugerido en cada paso).
5. Si algo está mal → corrige o pídele a Antigravity que ajuste ANTES de avanzar al siguiente paso.
**No avances al siguiente módulo si el actual tiene algo sin revisar.** Es más fácil corregir
un problema de arquitectura en un módulo simple que descubrirlo replicado en los 6.
 
---
 
## Paso 0 — Validar que lee los skills (ya hecho ✅)
 
---
 
## Paso 1 — Kernel compartido + Pacientes
 
**Prompt:**
> Implementa el kernel compartido (`shared/`) y el bounded context completo de Pacientes,
> siguiendo los skills `project-structure`, `hexagonal`, `ddd-guidelines`, `repository-pattern`,
> `naming-and-style` y `api-guidelines`. Usa los campos definidos en `hospital-domain` para
> Paciente. Registra las decisiones relevantes en `docs/decision-log.md` siguiendo el skill
> `decision-log`.
 
**Revisar:**
- [ ] `domain/` de Pacientes no importa nada de NestJS/TypeORM
- [ ] `Paciente` tiene factory method (`Paciente.crear(...)`), no constructor público abierto
- [ ] `PacienteRepositoryPort` (interfaz) vive en `domain/ports/`
- [ ] `TypeOrmPacienteRepository` (implementación) vive en `infrastructure/persistence/`
- [ ] El Mapper traduce dominio ↔ ORM, ninguna de las dos capas se mezcla
- [ ] `POST /pacientes` funciona de verdad contra Postgres (probarlo con Postman/Thunder Client/curl)
- [ ] `docs/decision-log.md` tiene al menos una entrada nueva de este módulo
**Commit sugerido:** `feat: bounded context de pacientes con hexagonal + ddd`
 
---
 
## Paso 2 — Médicos
 
**Prompt:**
> Implementa el bounded context de Médicos, siguiendo exactamente la misma estructura y
> patrones que usaste en Pacientes (mismos skills). Usa los campos definidos en
> `hospital-domain` para Médico.
 
**Revisar:** mismo checklist del Paso 1, adaptado a Médicos. Además:
- [ ] La estructura de carpetas es idéntica a la de Pacientes (mismo orden, mismos nombres de capa)
**Commit sugerido:** `feat: bounded context de medicos`
 
---
 
## Paso 3 — Agenda (Cita)
 
**Prompt:**
> Implementa el bounded context de Agenda con el agregado Cita, siguiendo los skills
> `ddd-guidelines`, `hexagonal`, `repository-pattern`, `domain-events`, `naming-and-style` y
> `api-guidelines`. Cita debe tener las transiciones de estado como métodos (solicitar,
> confirmar, cancelar, marcarComoAtendida), cada una emitiendo su evento de dominio
> correspondiente. Usa el Value Object RangoHorario. Registra decisiones en decision-log.
 
**Revisar:**
- [ ] No existe un `setEstado()` genérico — cada transición es un método propio con su invariante
- [ ] Cada método de transición valida el estado actual antes de cambiar
- [ ] Los eventos se acumulan en el agregado (`liberarEventos()`), no se publican desde dentro del dominio
- [ ] El caso de uso es quien publica los eventos al `EventEmitter2`, después de guardar
**Commit sugerido:** `feat: bounded context de agenda con eventos de dominio`
 
---
 
## Paso 4 — Historia Clínica (Event Sourcing)
 
**Prompt:**
> Implementa el bounded context de Historia Clínica usando Event Sourcing, siguiendo
> ESTRICTAMENTE el skill `event-sourcing` (que aplica solo aquí). El agregado HistoriaClinica
> debe reconstruirse aplicando su stream de eventos, no persistirse como estado final. Usa la
> tabla de eventos JSON simple descrita en el skill. Registra decisiones en decision-log.
 
**Revisar:**
- [ ] Existe `HistoriaClinicaEventStorePort`, no un `HistoriaClinicaRepositoryPort` convencional
- [ ] El método `desdeEventos()` reconstruye el agregado aplicando eventos en orden
- [ ] Al agregar una entrada clínica, se aplica el evento y se acumula como pendiente
- [ ] Ningún otro módulo (Paciente, Cita, Factura) fue modificado para usar este mismo patrón
**Commit sugerido:** `feat: historia clinica con event sourcing`
 
---
 
## Paso 5 — Facturación
 
**Prompt:**
> Implementa el bounded context de Facturación, con un listener que reaccione al evento
> `CitaAtendida` emitido por Agenda para generar una Factura automáticamente. Sigue los skills
> `ddd-guidelines`, `hexagonal`, `repository-pattern`, `domain-events`, `naming-and-style` y
> `api-guidelines`. Usa el Value Object Dinero para el total.
 
**Revisar:**
- [ ] Facturación NO importa nada directo de Agenda (ni un DTO, ni una clase)
- [ ] El listener está en `infrastructure/listeners/` de Facturación (quien reacciona), no en Agenda
- [ ] La conexión entre ambos módulos es únicamente el nombre del evento + su forma de datos
**Commit sugerido:** `feat: facturacion reactiva al evento CitaAtendida`
 
---
 
## Paso 6 — Farmacia (alcance mínimo)
 
**Prompt:**
> Implementa Farmacia con alcance mínimo: un listener que reaccione a un evento de receta
> registrada emitido por Historia Clínica, creando una Dispensacion simple. No implementes
> inventario complejo — está fuera del alcance acordado en hospital-domain.
 
**Revisar:**
- [ ] Se mantuvo el alcance mínimo (no se infló con inventario, stock, etc.)
- [ ] Mismo patrón de listener que en Facturación
**Commit sugerido:** `feat: farmacia como suscriptor de receta registrada`
 
---
 
## Antes de entregar
 
- [ ] Revisar `docs/decision-log.md` completo — debe poder responder solo, casi textual, las
      preguntas del Cuestionario (punto 11): cómo se entendió el negocio, bounded contexts,
      aggregate roots, entidades, value objects, eventos de dominio, patrones usados y descartados.
- [ ] Probar que `docker compose up -d` levanta todo desde cero en una carpeta limpia (clona tu
      propio repo en otra carpeta y pruébalo, simula lo que hará el evaluador).
- [ ] Poder explicar de memoria, sin mirar el código: por qué Cita es un Aggregate Root, qué pasa
      si intentas confirmar una cita cancelada, y cómo un evento llega de Agenda a Facturación
      sin que los módulos se conozcan entre sí.