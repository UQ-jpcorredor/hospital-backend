import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseFilters,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { SolicitarCitaUseCase } from '../../application/solicitar-cita.use-case';
import { ConfirmarCitaUseCase } from '../../application/confirmar-cita.use-case';
import { CancelarCitaUseCase } from '../../application/cancelar-cita.use-case';
import { MarcarCitaComoAtendidaUseCase } from '../../application/marcar-cita-como-atendida.use-case';
import { BuscarCitaUseCase } from '../../application/buscar-cita.use-case';
import { ListarCitasUseCase } from '../../application/listar-citas.use-case';
import { SolicitarCitaRequestDto } from './dto/solicitar-cita-request.dto';
import { CitaResponseDto, CitaResponseMapper } from './dto/cita-response.dto';
import { DomainExceptionFilter } from './filters/domain-exception.filter';

/**
 * Controlador HTTP: CitasController
 *
 * Rutas:
 * - POST   /citas                      → Solicitar cita (201)
 * - GET    /citas                      → Listar citas (200)
 * - GET    /citas/:id                  → Obtener cita (200/404)
 * - PATCH  /citas/:id/confirmar        → Confirmar cita (200/409)
 * - PATCH  /citas/:id/cancelar         → Cancelar cita (200/409)
 * - PATCH  /citas/:id/atender          → Marcar como atendida (200/409)
 *
 * Las transiciones de estado usan PATCH con sub-recurso explícito, siguiendo
 * la convención REST para acciones de estado (no PUT/POST genérico).
 */
@ApiTags('Agenda (Citas)')
@Controller('citas')
@UseFilters(DomainExceptionFilter)
export class CitasController {
  constructor(
    private readonly solicitarCita: SolicitarCitaUseCase,
    private readonly confirmarCita: ConfirmarCitaUseCase,
    private readonly cancelarCita: CancelarCitaUseCase,
    private readonly marcarComoAtendida: MarcarCitaComoAtendidaUseCase,
    private readonly buscarCita: BuscarCitaUseCase,
    private readonly listarCitas: ListarCitasUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Solicitar una nueva cita médica' })
  @ApiResponse({ status: 201, description: 'Cita solicitada correctamente.', type: CitaResponseDto })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 409, description: 'El médico o paciente ya tiene una cita en ese horario (solapamiento).' })
  async solicitar(@Body() dto: SolicitarCitaRequestDto): Promise<CitaResponseDto> {
    const cita = await this.solicitarCita.ejecutar({
      pacienteId: dto.pacienteId,
      medicoId: dto.medicoId,
      inicioRango: new Date(dto.inicioRango),
      finRango: new Date(dto.finRango),
      motivoConsulta: dto.motivoConsulta,
    });
    return CitaResponseMapper.desde(cita);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las citas' })
  @ApiResponse({ status: 200, description: 'Lista de citas.', type: [CitaResponseDto] })
  async listar(): Promise<CitaResponseDto[]> {
    return CitaResponseMapper.desdeLista(await this.listarCitas.ejecutar());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una cita por ID' })
  @ApiParam({ name: 'id', description: 'UUID de la cita', example: 'c3d4e5f6-a7b8-9012-cdef-123456789012' })
  @ApiResponse({ status: 200, description: 'Cita encontrada.', type: CitaResponseDto })
  @ApiResponse({ status: 404, description: 'Cita no encontrada.' })
  async obtener(@Param('id', ParseUUIDPipe) id: string): Promise<CitaResponseDto> {
    return CitaResponseMapper.desde(await this.buscarCita.ejecutar(id));
  }

  @Patch(':id/confirmar')
  @ApiOperation({ summary: 'Confirmar una cita (SOLICITADA → CONFIRMADA)' })
  @ApiParam({ name: 'id', description: 'UUID de la cita' })
  @ApiResponse({ status: 200, description: 'Cita confirmada.' })
  @ApiResponse({ status: 404, description: 'Cita no encontrada.' })
  @ApiResponse({ status: 409, description: 'La cita no está en estado SOLICITADA.' })
  async confirmar(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.confirmarCita.ejecutar(id);
  }

  @Patch(':id/cancelar')
  @ApiOperation({ summary: 'Cancelar una cita' })
  @ApiParam({ name: 'id', description: 'UUID de la cita' })
  @ApiResponse({ status: 200, description: 'Cita cancelada.' })
  @ApiResponse({ status: 404, description: 'Cita no encontrada.' })
  @ApiResponse({ status: 409, description: 'La cita no puede cancelarse en su estado actual.' })
  async cancelar(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.cancelarCita.ejecutar(id);
  }

  @Patch(':id/atender')
  @ApiOperation({ summary: 'Marcar una cita como atendida (CONFIRMADA → ATENDIDA)' })
  @ApiParam({ name: 'id', description: 'UUID de la cita' })
  @ApiResponse({ status: 200, description: 'Cita marcada como atendida. Se genera una factura automáticamente.' })
  @ApiResponse({ status: 404, description: 'Cita no encontrada.' })
  @ApiResponse({ status: 409, description: 'La cita no está en estado CONFIRMADA.' })
  async atender(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.marcarComoAtendida.ejecutar(id);
  }
}
