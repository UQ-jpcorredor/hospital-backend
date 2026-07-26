import { Inject, Injectable } from '@nestjs/common';
import { FACTURA_REPOSITORY } from '../domain/ports/factura-repository.port';
import type { FacturaRepositoryPort } from '../domain/ports/factura-repository.port';
import { Factura } from '../domain/factura.entity';

@Injectable()
export class ListarFacturasUseCase {
  constructor(
    @Inject(FACTURA_REPOSITORY)
    private readonly facturaRepository: FacturaRepositoryPort,
  ) {}

  async ejecutar(): Promise<Factura[]> {
    return this.facturaRepository.listar();
  }
}
