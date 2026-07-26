---
name: event-sourcing
description: Usar ÚNICAMENTE al implementar el agregado HistoriaClinica. Define cómo reconstruir el estado a partir de un stream de eventos inmutables, en vez de persistir el estado final. No usar para ningún otro agregado del proyecto (Paciente, Medico, Cita, Factura no usan este patrón).
---

# Event Sourcing — exclusivo de Historia Clínica

## Alcance (leer primero)

Este patrón aplica **solo** al agregado `HistoriaClinica`. Ningún otro bounded context lo usa.
Si estás implementando Paciente, Medico, Cita o Factura, **ignora este skill** y usa
`repository-pattern` convencional.

## Por qué solo aquí (justificación para el Cuestionario)

Una historia clínica necesita, por naturaleza del negocio (y a menudo por regulación), un
registro inmutable y completo de cada cambio: qué diagnóstico se agregó, cuándo, quién lo hizo,
si una nota se corrigió después. Guardar solo el "estado final" (como se hace con Paciente o
Cita) perdería esa trazabilidad. Event Sourcing resuelve exactamente ese problema: el estado
nunca se sobrescribe, se reconstruye a partir de la secuencia completa de eventos ocurridos.

No se aplicó a los demás agregados porque no tienen ese requisito de auditoría — hacerlo allí
sería complejidad añadida sin un problema real que resolver (ver justificación de descarte de
Outbox/Saga en el skill `architecture`, mismo criterio).

## Diferencia con Domain Events (skill aparte)

- **Domain Events** (`domain-events` skill): notifican que algo pasó, para que *otro* bounded
  context reaccione. Se publican y se olvidan; no se usan para reconstruir estado.
- **Event Sourcing** (este skill): los eventos SON la fuente de verdad del propio agregado.
  El estado actual de `HistoriaClinica` se calcula aplicando, en orden, todos sus eventos.

Ambos pueden coexistir: `HistoriaClinica` puede usar Event Sourcing internamente para su propio
estado, y además emitir un Domain Event (ej. `RecetaRegistrada`) para notificar a Farmacia.

## Eventos del agregado HistoriaClinica

```typescript
// domain/events/historia-clinica-creada.event.ts
export class HistoriaClinicaCreada {
  constructor(public readonly historiaClinicaId: string, public readonly pacienteId: string) {}
}

// domain/events/entrada-clinica-agregada.event.ts
export class EntradaClinicaAgregada {
  constructor(
    public readonly historiaClinicaId: string,
    public readonly entradaId: string,
    public readonly diagnostico: string,
    public readonly notas: string,
    public readonly medicoId: string,
    public readonly ocurrioEn: Date,
  ) {}
}
```

## El agregado se reconstruye aplicando eventos

```typescript
// domain/historia-clinica.entity.ts
export class HistoriaClinica {
  private id: string;
  private pacienteId: string;
  private entradas: EntradaClinica[] = [];
  private version = 0;

  // Reconstrucción: se aplica cada evento del stream en orden
  static desdeEventos(eventos: unknown[]): HistoriaClinica {
    const historia = new HistoriaClinica();
    eventos.forEach((evento) => historia.aplicar(evento, false));
    return historia;
  }

  private aplicar(evento: unknown, esNuevo: boolean): void {
    if (evento instanceof HistoriaClinicaCreada) {
      this.id = evento.historiaClinicaId;
      this.pacienteId = evento.pacienteId;
    } else if (evento instanceof EntradaClinicaAgregada) {
      this.entradas.push(EntradaClinica.desde(evento));
    }
    this.version++;
    if (esNuevo) this.eventosPendientes.push(evento);
  }

  private eventosPendientes: unknown[] = [];

  agregarEntrada(diagnostico: string, notas: string, medicoId: string): void {
    // invariantes de negocio aquí antes de aplicar el evento
    this.aplicar(
      new EntradaClinicaAgregada(this.id, crypto.randomUUID(), diagnostico, notas, medicoId, new Date()),
      true,
    );
  }

  liberarEventosPendientes(): unknown[] {
    const eventos = [...this.eventosPendientes];
    this.eventosPendientes = [];
    return eventos;
  }
}
```

## Persistencia: Event Store, no Repository convencional

En vez de una tabla que refleje el estado actual, se persiste el stream de eventos:

```typescript
// domain/ports/historia-clinica-event-store.port.ts
export interface HistoriaClinicaEventStorePort {
  guardarEventos(historiaClinicaId: string, eventos: unknown[], versionEsperada: number): Promise<void>;
  obtenerEventos(historiaClinicaId: string): Promise<unknown[]>;
}
```

El adaptador concreto (`infrastructure/`) puede implementarse de forma simple para el alcance de
esta prueba: una tabla `eventos_historia_clinica` con columnas (`id`, `agregado_id`, `tipo_evento`,
`payload` en JSON, `version`, `ocurrio_en`). No hace falta un Event Store especializado
(EventStoreDB, etc.) para demostrar el patrón — la tabla JSON es suficiente y honesta dado el
tiempo disponible.

## Qué NO hacer

- No repliques este mecanismo en Paciente, Medico, Cita o Factura "por consistencia" — sería
  ignorar la decisión ya documentada y añadir complejidad injustificada.
- No mezcles Event Sourcing con una tabla de estado final para Historia Clínica "por si acaso" —
  si necesitas una vista de lectura rápida (proyección), constrúyela aparte y documenta que es
  una proyección derivada, no la fuente de verdad.
