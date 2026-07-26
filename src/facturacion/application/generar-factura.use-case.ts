import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { FACTURA_REPOSITORY } from '../domain/ports/factura-repository.port';
import type { FacturaRepositoryPort } from '../domain/ports/factura-repository.port';
import { Factura } from '../domain/factura.entity';
import { Dinero } from '../domain/value-objects/dinero.vo';

export interface GenerarFacturaCommand {
  citaId: string;
  pacienteId: string;
  medicoId: string;
  montoTotal: number;
  moneda?: string;
}

/**
 * Caso de uso: GenerarFacturaUseCase
 *
 * Llamado por el listener GenerarFacturaAlAtenderCitaListener en respuesta
 * al Domain Event CitaAtendida. No es invocado directamente por el controlador HTTP.
 *
 * El monto total podría calcularse en el futuro desde una tabla de tarifas.
 * Por ahora usa el valor recibido en el comando.
 */
@Injectable()
export class GenerarFacturaUseCase {
  constructor(
    @Inject(FACTURA_REPOSITORY)
    private readonly facturaRepository: FacturaRepositoryPort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async ejecutar(command: GenerarFacturaCommand): Promise<Factura> {
    const total = new Dinero(command.montoTotal, command.moneda ?? 'COP');

    const factura = Factura.generar({
      citaId: command.citaId,
      pacienteId: command.pacienteId,
      medicoId: command.medicoId,
      total,
    });

    await this.facturaRepository.guardar(factura);

    factura
      .liberarEventos()
      .forEach((evento) =>
        this.eventEmitter.emit(evento.constructor.name, evento),
      );

    return factura;
  }
}
