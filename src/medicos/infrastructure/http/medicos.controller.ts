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
  async listar(): Promise<MedicoResponseDto[]> {
    const medicos = await this.listarMedicos.ejecutar();
    return MedicoResponseMapper.desdeLista(medicos);
  }

  @Get(':id')
  async obtener(@Param('id') id: string): Promise<MedicoResponseDto> {
    const medico = await this.buscarMedico.ejecutar(id);
    return MedicoResponseMapper.desde(medico);
  }
}
