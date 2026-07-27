import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseFilters,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { AbrirHistoriaClinicaUseCase } from '../../application/abrir-historia-clinica.use-case';
import { AgregarEntradaClinicaUseCase } from '../../application/agregar-entrada-clinica.use-case';
import { ConsultarHistoriaClinicaUseCase } from '../../application/consultar-historia-clinica.use-case';
import {
  AbrirHistoriaClinicaRequestDto,
  AgregarEntradaRequestDto,
} from './dto/historia-clinica-request.dto';
import {
  HistoriaClinicaResponseDto,
  HistoriaClinicaResponseMapper,
} from './dto/historia-clinica-response.dto';
import { DomainExceptionFilter } from './filters/domain-exception.filter';

/**
 * Controlador HTTP: HistoriaClinicaController
 *
 * Rutas:
 * - POST /historias-clinicas             → Abrir historia clínica (201)
 * - GET  /historias-clinicas/:id         → Consultar historia clínica (200 / 404)
 * - POST /historias-clinicas/:id/entradas → Agregar entrada clínica (201)
 */
@ApiTags('Historia Clínica')
@Controller('historias-clinicas')
@UseFilters(DomainExceptionFilter)
export class HistoriaClinicaController {
  constructor(
    private readonly abrirHistoriaClinica: AbrirHistoriaClinicaUseCase,
    private readonly agregarEntrada: AgregarEntradaClinicaUseCase,
    private readonly consultarHistoriaClinica: ConsultarHistoriaClinicaUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Abrir una nueva historia clínica para un paciente' })
  @ApiResponse({ status: 201, description: 'Historia clínica abierta.', type: HistoriaClinicaResponseDto })
  @ApiResponse({ status: 400, description: 'pacienteId inválido.' })
  @ApiResponse({ status: 409, description: 'El paciente ya tiene una historia clínica.' })
  async abrir(
    @Body() dto: AbrirHistoriaClinicaRequestDto,
  ): Promise<HistoriaClinicaResponseDto> {
    const historia = await this.abrirHistoriaClinica.ejecutar(dto.pacienteId);
    return HistoriaClinicaResponseMapper.desde(historia);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar una historia clínica por ID (reconstruida desde event store)' })
  @ApiParam({ name: 'id', description: 'UUID de la historia clínica', example: 'e5f6a7b8-c9d0-1234-efab-345678901234' })
  @ApiResponse({ status: 200, description: 'Historia clínica encontrada.', type: HistoriaClinicaResponseDto })
  @ApiResponse({ status: 404, description: 'Historia clínica no encontrada.' })
  async consultar(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<HistoriaClinicaResponseDto> {
    const historia = await this.consultarHistoriaClinica.ejecutar(id);
    return HistoriaClinicaResponseMapper.desde(historia);
  }

  @Post(':id/entradas')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Agregar una entrada clínica (diagnóstico/notas/receta) a la historia' })
  @ApiParam({ name: 'id', description: 'UUID de la historia clínica' })
  @ApiResponse({ status: 201, description: 'Entrada agregada. Si incluye receta, se genera dispensación en Farmacia.', type: HistoriaClinicaResponseDto })
  @ApiResponse({ status: 400, description: 'Datos inválidos.' })
  @ApiResponse({ status: 404, description: 'Historia clínica no encontrada.' })
  async agregar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AgregarEntradaRequestDto,
  ): Promise<HistoriaClinicaResponseDto> {
    const historia = await this.agregarEntrada.ejecutar({
      historiaClinicaId: id,
      diagnostico: dto.diagnostico,
      notas: dto.notas,
      medicoId: dto.medicoId,
      receta: dto.receta,
    });
    return HistoriaClinicaResponseMapper.desde(historia);
  }
}
