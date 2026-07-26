import { Controller, Get } from '@nestjs/common';
import { ListarDispensacionesUseCase } from '../../application/listar-dispensaciones.use-case';
import { DispensacionResponseDto, DispensacionResponseMapper } from './dto/dispensacion-response.dto';

/**
 * Controlador HTTP mínimo de Farmacia.
 * Solo expone lectura de dispensaciones — la creación es automática por evento.
 *
 * GET /dispensaciones → Listar todas las dispensaciones pendientes y dispensadas.
 */
@Controller('dispensaciones')
export class DispensacionesController {
  constructor(
    private readonly listarDispensaciones: ListarDispensacionesUseCase,
  ) {}

  @Get()
  async listar(): Promise<DispensacionResponseDto[]> {
    return DispensacionResponseMapper.desdeLista(await this.listarDispensaciones.ejecutar());
  }
}

