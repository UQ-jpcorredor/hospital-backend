import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { FACTURA_REPOSITORY } from '../domain/ports/factura-repository.port';
import type { FacturaRepositoryPort } from '../domain/ports/factura-repository.port';
import { FacturaNoEncontradaError } from '../domain/errors/factura-no-encontrada.error';

/**
 * Caso de uso: RegistrarPagoUseCase
 *
 * Recupera la factura, invoca pagar() (que valida la invariante PENDIENTE),
 * persiste y publica FacturaPagada.
 */
@Injectable()
export class RegistrarPagoUseCase {
  constructor(
    @Inject(FACTURA_REPOSITORY)
    private readonly facturaRepository: FacturaRepositoryPort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async ejecutar(facturaId: string): Promise<void> {
    const factura = await this.facturaRepository.buscarPorId(facturaId);
    if (!factura) throw new FacturaNoEncontradaError(facturaId);

    factura.pagar();

    await this.facturaRepository.guardar(factura);

    factura
      .liberarEventos()
      .forEach((evento) =>
        this.eventEmitter.emit(evento.constructor.name, evento),
      );
  }
}
