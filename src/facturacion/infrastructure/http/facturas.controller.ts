import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  UseFilters,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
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
 * - GET   /facturas            → Listar todas (200)
 * - GET   /facturas/:id        → Obtener por id (200 / 404)
 * - PATCH /facturas/:id/pagar  → Registrar pago (200 / 409)
 */
@ApiTags('Facturación')
@Controller('facturas')
@UseFilters(DomainExceptionFilter)
export class FacturasController {
  constructor(
    private readonly buscarFactura: BuscarFacturaUseCase,
    private readonly listarFacturas: ListarFacturasUseCase,
    private readonly registrarPago: RegistrarPagoUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas las facturas (generadas automáticamente al atender una cita)' })
  @ApiResponse({ status: 200, description: 'Lista de facturas.', type: [FacturaResponseDto] })
  async listar(): Promise<FacturaResponseDto[]> {
    return FacturaResponseMapper.desdeLista(await this.listarFacturas.ejecutar());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una factura por ID' })
  @ApiParam({ name: 'id', description: 'UUID de la factura', example: 'f6a7b8c9-d0e1-2345-fabc-456789012345' })
  @ApiResponse({ status: 200, description: 'Factura encontrada.', type: FacturaResponseDto })
  @ApiResponse({ status: 404, description: 'Factura no encontrada.' })
  async obtener(@Param('id', ParseUUIDPipe) id: string): Promise<FacturaResponseDto> {
    return FacturaResponseMapper.desde(await this.buscarFactura.ejecutar(id));
  }

  @Patch(':id/pagar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Registrar el pago de una factura (PENDIENTE → PAGADA)' })
  @ApiParam({ name: 'id', description: 'UUID de la factura' })
  @ApiResponse({ status: 200, description: 'Factura marcada como pagada.' })
  @ApiResponse({ status: 404, description: 'Factura no encontrada.' })
  @ApiResponse({ status: 409, description: 'La factura ya fue pagada o anulada.' })
  async pagar(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.registrarPago.ejecutar(id);
  }
}
