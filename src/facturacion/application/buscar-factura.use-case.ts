import { Inject, Injectable } from '@nestjs/common';
import { FACTURA_REPOSITORY } from '../domain/ports/factura-repository.port';
import type { FacturaRepositoryPort } from '../domain/ports/factura-repository.port';
import { Factura } from '../domain/factura.entity';
import { FacturaNoEncontradaError } from '../domain/errors/factura-no-encontrada.error';

@Injectable()
export class BuscarFacturaUseCase {
  constructor(
    @Inject(FACTURA_REPOSITORY)
    private readonly facturaRepository: FacturaRepositoryPort,
  ) {}

  async ejecutar(id: string): Promise<Factura> {
    const factura = await this.facturaRepository.buscarPorId(id);
    if (!factura) throw new FacturaNoEncontradaError(id);
    return factura;
  }
}
