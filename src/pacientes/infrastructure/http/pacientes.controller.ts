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
import { RegistrarPacienteUseCase } from '../../application/registrar-paciente.use-case';
import { BuscarPacienteUseCase } from '../../application/buscar-paciente.use-case';
import { ListarPacientesUseCase } from '../../application/listar-pacientes.use-case';
import { CrearPacienteRequestDto } from './dto/crear-paciente-request.dto';
import {
  PacienteResponseDto,
  PacienteResponseMapper,
} from './dto/paciente-response.dto';
import { DomainExceptionFilter } from './filters/domain-exception.filter';

/**
 * Controlador HTTP: PacientesController
 *
 * Adaptador de entrada (driving adapter) para el bounded context Pacientes.
 * Su única responsabilidad: recibir la petición HTTP, delegar al caso de uso
 * correspondiente y transformar el resultado en una respuesta HTTP.
 * No contiene lógica de negocio.
 *
 * Rutas expuestas:
 * - POST   /pacientes         → Registrar un nuevo paciente (201 Created)
 * - GET    /pacientes         → Listar todos los pacientes (200 OK)
 * - GET    /pacientes/:id     → Obtener paciente por id (200 OK / 404)
 */
@Controller('pacientes')
@UseFilters(DomainExceptionFilter)
export class PacientesController {
  constructor(
    private readonly registrarPaciente: RegistrarPacienteUseCase,
    private readonly buscarPaciente: BuscarPacienteUseCase,
    private readonly listarPacientes: ListarPacientesUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async crear(
    @Body() dto: CrearPacienteRequestDto,
  ): Promise<PacienteResponseDto> {
    const paciente = await this.registrarPaciente.ejecutar({
      nombre: dto.nombre,
      numeroDocumento: dto.numeroDocumento,
      fechaNacimiento: new Date(dto.fechaNacimiento),
      tipoAfiliacion: dto.tipoAfiliacion,
      telefono: dto.telefono,
      direccion: dto.direccion,
    });
    return PacienteResponseMapper.desde(paciente);
  }

  @Get()
  async listar(): Promise<PacienteResponseDto[]> {
    const pacientes = await this.listarPacientes.ejecutar();
    return PacienteResponseMapper.desdeLista(pacientes);
  }

  @Get(':id')
  async obtener(@Param('id') id: string): Promise<PacienteResponseDto> {
    const paciente = await this.buscarPaciente.ejecutar(id);
    return PacienteResponseMapper.desde(paciente);
  }
}
