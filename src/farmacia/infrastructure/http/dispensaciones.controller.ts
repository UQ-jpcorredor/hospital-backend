import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ListarDispensacionesUseCase } from '../../application/listar-dispensaciones.use-case';
import { DispensacionResponseDto, DispensacionResponseMapper } from './dto/dispensacion-response.dto';

/**
 * Controlador HTTP mínimo de Farmacia.
 * Solo expone lectura de dispensaciones — la creación es automática por evento.
 *
 * GET /dispensaciones → Listar todas las dispensaciones pendientes y dispensadas.
 */
@ApiTags('Farmacia')
@Controller('dispensaciones')
export class DispensacionesController {
  constructor(
    private readonly listarDispensaciones: ListarDispensacionesUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar dispensaciones (generadas automáticamente al registrar una receta en Historia Clínica)' })
  @ApiResponse({ status: 200, description: 'Lista de dispensaciones.', type: [DispensacionResponseDto] })
  async listar(): Promise<DispensacionResponseDto[]> {
    return DispensacionResponseMapper.desdeLista(await this.listarDispensaciones.ejecutar());
  }
}
