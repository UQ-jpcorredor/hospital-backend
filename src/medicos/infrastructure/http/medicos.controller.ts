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
import { RegistrarMedicoUseCase } from '../../application/registrar-medico.use-case';
import { BuscarMedicoUseCase } from '../../application/buscar-medico.use-case';
import { ListarMedicosUseCase } from '../../application/listar-medicos.use-case';
import { CrearMedicoRequestDto } from './dto/crear-medico-request.dto';
import {
  MedicoResponseDto,
  MedicoResponseMapper,
} from './dto/medico-response.dto';
import { DomainExceptionFilter } from './filters/domain-exception.filter';

/**
 * Controlador HTTP: MedicosController
 *
 * Adaptador de entrada para el bounded context Médicos.
 * Recibe peticiones HTTP, delega al caso de uso y mapea la respuesta.
 * No contiene lógica de negocio.
 *
 * Rutas expuestas:
 * - POST   /medicos        → Registrar un nuevo médico (201 Created)
 * - GET    /medicos        → Listar todos los médicos (200 OK)
 * - GET    /medicos/:id    → Obtener médico por id (200 OK / 404)
 */
@ApiTags('Médicos')
@Controller('medicos')
@UseFilters(DomainExceptionFilter)
export class MedicosController {
  constructor(
    private readonly registrarMedico: RegistrarMedicoUseCase,
    private readonly buscarMedico: BuscarMedicoUseCase,
    private readonly listarMedicos: ListarMedicosUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un nuevo médico' })
  @ApiResponse({ status: 201, description: 'Médico registrado correctamente.', type: MedicoResponseDto })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 409, description: 'Ya existe un médico con ese número de documento o registro médico.' })
  async crear(
    @Body() dto: CrearMedicoRequestDto,
  ): Promise<MedicoResponseDto> {
    const medico = await this.registrarMedico.ejecutar({
      nombre: dto.nombre,
      numeroDocumento: dto.numeroDocumento,
      especialidad: dto.especialidad,
      numeroRegistroMedico: dto.numeroRegistroMedico,
    });
    return MedicoResponseMapper.desde(medico);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los médicos' })
  @ApiResponse({ status: 200, description: 'Lista de médicos.', type: [MedicoResponseDto] })
  async listar(): Promise<MedicoResponseDto[]> {
    const medicos = await this.listarMedicos.ejecutar();
    return MedicoResponseMapper.desdeLista(medicos);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un médico por ID' })
  @ApiParam({ name: 'id', description: 'UUID del médico', example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901' })
  @ApiResponse({ status: 200, description: 'Médico encontrado.', type: MedicoResponseDto })
  @ApiResponse({ status: 404, description: 'Médico no encontrado.' })
  async obtener(@Param('id', ParseUUIDPipe) id: string): Promise<MedicoResponseDto> {
    const medico = await this.buscarMedico.ejecutar(id);
    return MedicoResponseMapper.desde(medico);
  }
}
