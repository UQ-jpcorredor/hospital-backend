import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FacturaOrmEntity } from './infrastructure/persistence/factura-orm.entity';
import { TypeOrmFacturaRepository } from './infrastructure/persistence/typeorm-factura.repository';
import { FACTURA_REPOSITORY } from './domain/ports/factura-repository.port';
import { GenerarFacturaUseCase } from './application/generar-factura.use-case';
import { RegistrarPagoUseCase } from './application/registrar-pago.use-case';
import { BuscarFacturaUseCase } from './application/buscar-factura.use-case';
import { ListarFacturasUseCase } from './application/listar-facturas.use-case';
import { GenerarFacturaAlAtenderCitaListener } from './infrastructure/listeners/generar-factura-al-atender-cita.listener';
import { FacturasController } from './infrastructure/http/facturas.controller';

/**
 * Módulo NestJS: FacturacionModule
 *
 * Incluye el listener GenerarFacturaAlAtenderCitaListener como provider
 * para que NestJS lo instancie y @OnEvent sea registrado por EventEmitter2.
 */
@Module({
  imports: [TypeOrmModule.forFeature([FacturaOrmEntity])],
  providers: [
    { provide: FACTURA_REPOSITORY, useClass: TypeOrmFacturaRepository },
    GenerarFacturaUseCase,
    RegistrarPagoUseCase,
    BuscarFacturaUseCase,
    ListarFacturasUseCase,
    // Listener cross-BC: reacciona a CitaAtendida de Agenda
    GenerarFacturaAlAtenderCitaListener,
  ],
  controllers: [FacturasController],
})
export class FacturacionModule {}
