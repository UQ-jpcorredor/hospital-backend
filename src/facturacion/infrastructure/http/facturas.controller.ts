import {
  Controller,
  Get,
  Param,
  Patch,
  UseFilters,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { BuscarFacturaUseCase } from '../../application/buscar-factura.use-case';
import { ListarFacturasUseCase } from '../../application/listar-facturas.use-case';
import { RegistrarPagoUseCase } from '../../application/registrar-pago.use-case';
import { FacturaResponseDto, FacturaResponseMapper } from './dto/factura-response.dto';
import { DomainExceptionFilter } from './filters/domain-exception.filter';

/**
 * Controlador HTTP: FacturasController
 *
 * Las facturas se crean automáticamente vía listener (no por POST manual).
 * El controlador expone solo lectura y la acción de pago.
 *
 * Rutas:
 * - GET   /facturas        → Listar todas (200)
 * - GET   /facturas/:id   → Obtener por id (200 / 404)
 * - PATCH /facturas/:id/pagar → Registrar pago (200 / 409)
 */
@Controller('facturas')
@UseFilters(DomainExceptionFilter)
export class FacturasController {
  constructor(
    private readonly buscarFactura: BuscarFacturaUseCase,
    private readonly listarFacturas: ListarFacturasUseCase,
    private readonly registrarPago: RegistrarPagoUseCase,
  ) {}

  @Get()
  async listar(): Promise<FacturaResponseDto[]> {
    return FacturaResponseMapper.desdeLista(await this.listarFacturas.ejecutar());
  }

  @Get(':id')
  async obtener(@Param('id') id: string): Promise<FacturaResponseDto> {
    return FacturaResponseMapper.desde(await this.buscarFactura.ejecutar(id));
  }

  @Patch(':id/pagar')
  @HttpCode(HttpStatus.OK)
  async pagar(@Param('id') id: string): Promise<void> {
    await this.registrarPago.ejecutar(id);
  }
}
