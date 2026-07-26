import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseFilters,
} from '@nestjs/common';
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
  async abrir(
    @Body() dto: AbrirHistoriaClinicaRequestDto,
  ): Promise<HistoriaClinicaResponseDto> {
    const historia = await this.abrirHistoriaClinica.ejecutar(dto.pacienteId);
    return HistoriaClinicaResponseMapper.desde(historia);
  }

  @Get(':id')
  async consultar(
    @Param('id') id: string,
  ): Promise<HistoriaClinicaResponseDto> {
    const historia = await this.consultarHistoriaClinica.ejecutar(id);
    return HistoriaClinicaResponseMapper.desde(historia);
  }

  @Post(':id/entradas')
  @HttpCode(HttpStatus.CREATED)
  async agregar(
    @Param('id') id: string,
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
