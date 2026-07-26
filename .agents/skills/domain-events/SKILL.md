---
name: domain-events
description: Usar al implementar comunicación entre bounded contexts distintos (ej. Agenda notificando a Facturación, Historia Clínica notificando a Farmacia), o al decidir si una acción del dominio debe generar un evento. Consulta antes de acoplar directamente dos módulos.
---

# Eventos de Dominio

## Para qué existen aquí

Los bounded contexts de este proyecto (ver skill `hospital-domain`) no se llaman entre sí
directamente. Cuando algo relevante ocurre dentro de un agregado, este emite un evento; otros
contextos que necesiten reaccionar se suscriben a ese evento. Esto evita que, por ejemplo,
Agenda tenga que conocer la existencia de Facturación.

**No confundir con Event Sourcing** (skill aparte): aquí los eventos son *notificaciones* de
que algo pasó, usadas para desacoplar módulos. No se usan para reconstruir el estado del
agregado — eso solo aplica a Historia Clínica.

## Estructura de un evento de dominio

```typescript
// domain/events/cita-confirmada.event.ts
export class CitaConfirmada {
  constructor(
    public readonly citaId: string,
    public readonly pacienteId: string,
    public readonly medicoId: string,
    public readonly ocurrioEn: Date = new Date(),
  ) {}
}
```

Convención de nombres: sustantivo + verbo en participio pasado, en español (ver skill
`naming-and-style`) — `CitaConfirmada`, `PacienteRegistrado`, `RecetaRegistrada`.

## Cómo se emiten (dentro del Aggregate Root)

El agregado acumula eventos internamente; no los publica directamente (evita que el dominio
dependa de un event bus concreto — eso rompería Hexagonal).

```typescript
// domain/cita.entity.ts
export class Cita {
  private eventos: unknown[] = [];

  confirmar(): void {
    // ...validaciones de invariantes...
    this.estado = EstadoDeCita.CONFIRMADA;
    this.eventos.push(new CitaConfirmada(this.id, this.pacienteId, this.medicoId));
  }

  liberarEventos(): unknown[] {
    const eventos = [...this.eventos];
    this.eventos = [];
    return eventos;
  }
}
```

## Quién los publica de verdad (infraestructura)

El caso de uso, después de guardar el agregado, toma los eventos acumulados y los publica a
través del event bus de NestJS (`EventEmitter2`):

```typescript
// application/confirmar-cita.use-case.ts
@Injectable()
export class ConfirmarCitaUseCase {
  constructor(
    @Inject(CITA_REPOSITORY) private readonly repo: CitaRepositoryPort,
    private readonly eventBus: EventEmitter2,
  ) {}

  async ejecutar(citaId: string): Promise<void> {
    const cita = await this.repo.buscarPorId(citaId);
    cita.confirmar();
    await this.repo.guardar(cita);
    cita.liberarEventos().forEach((evento) => this.eventBus.emit(evento.constructor.name, evento));
  }
}
```

## Quién se suscribe (en el bounded context consumidor)

```typescript
// infrastructure/listeners/generar-factura-al-confirmar-cita.listener.ts
@Injectable()
export class GenerarFacturaAlConfirmarCitaListener {
  constructor(private readonly generarFacturaUseCase: GenerarFacturaUseCase) {}

  @OnEvent('CitaConfirmada')
  async manejar(evento: CitaConfirmada): Promise<void> {
    await this.generarFacturaUseCase.ejecutar(evento.citaId, evento.pacienteId);
  }
}
```

## Qué NO hacer

- No hacer que Agenda importe algo de Facturación (ni siquiera un DTO) para "avisarle" — la
  única conexión permitida es el nombre del evento y su forma de datos.
- No usar eventos de dominio para operaciones que requieren respuesta inmediata/síncrona dentro
  de la misma transacción (ej. validar algo antes de confirmar) — eso es lógica dentro del
  mismo agregado o una consulta directa, no un evento.
