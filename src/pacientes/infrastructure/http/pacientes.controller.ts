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
@ApiTags('Pacientes')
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
  @ApiOperation({ summary: 'Registrar un nuevo paciente' })
  @ApiResponse({ status: 201, description: 'Paciente registrado correctamente.', type: PacienteResponseDto })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 409, description: 'Ya existe un paciente con ese número de documento.' })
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
  @ApiOperation({ summary: 'Listar todos los pacientes' })
  @ApiResponse({ status: 200, description: 'Lista de pacientes.', type: [PacienteResponseDto] })
  async listar(): Promise<PacienteResponseDto[]> {
    const pacientes = await this.listarPacientes.ejecutar();
    return PacienteResponseMapper.desdeLista(pacientes);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un paciente por ID' })
  @ApiParam({ name: 'id', description: 'UUID del paciente', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  @ApiResponse({ status: 200, description: 'Paciente encontrado.', type: PacienteResponseDto })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado.' })
  async obtener(@Param('id', ParseUUIDPipe) id: string): Promise<PacienteResponseDto> {
    const paciente = await this.buscarPaciente.ejecutar(id);
    return PacienteResponseMapper.desde(paciente);
  }
}
