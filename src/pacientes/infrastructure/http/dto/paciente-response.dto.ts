import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Paciente, TipoAfiliacion } from '../../../domain/paciente.entity';

class DireccionResponseDto {
  @ApiProperty({ example: 'Calle 45 # 22-10' })
  calle: string;

  @ApiProperty({ example: 'Bogotá' })
  ciudad: string;
}

/**
 * Response DTO: PacienteResponseDto
 *
 * Define exactamente qué campos se exponen en las respuestas HTTP.
 * Al ser una clase plana (no la entidad de dominio), el contrato HTTP
 * queda desacoplado del modelo interno — cambios en Paciente no rompen
 * automáticamente la API.
 */
export class PacienteResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID del paciente' })
  id: string;

  @ApiProperty({ example: 'María López', description: 'Nombre completo' })
  nombre: string;

  @ApiProperty({ example: '1234567890', description: 'Número de documento' })
  numeroDocumento: string;

  @ApiProperty({ example: '1990-05-20', description: 'Fecha de nacimiento (YYYY-MM-DD)' })
  fechaNacimiento: string;

  @ApiProperty({ enum: TipoAfiliacion, example: TipoAfiliacion.CONTRIBUTIVO })
  tipoAfiliacion: TipoAfiliacion;

  @ApiPropertyOptional({ example: '3001234567', nullable: true })
  telefono: string | null;

  @ApiPropertyOptional({ type: DireccionResponseDto, nullable: true })
  direccion: { calle: string; ciudad: string } | null;
}

/**
 * Mapper de respuesta HTTP.
 * Traduce el Aggregate Root Paciente → PacienteResponseDto.
 * Centralizar aquí evita que cada controlador construya el DTO a mano.
 */
export class PacienteResponseMapper {
  static desde(paciente: Paciente): PacienteResponseDto {
    const dto = new PacienteResponseDto();
    dto.id = paciente.id;
    dto.nombre = paciente.nombre;
    dto.numeroDocumento = paciente.numeroDocumento.valor;
    const fecha =
      paciente.fechaNacimiento instanceof Date
        ? paciente.fechaNacimiento
        : new Date(paciente.fechaNacimiento);
    dto.fechaNacimiento = fecha.toISOString().split('T')[0];
    dto.tipoAfiliacion = paciente.tipoAfiliacion;
    dto.telefono = paciente.telefono ?? null;
    dto.direccion = paciente.direccion
      ? { calle: paciente.direccion.calle, ciudad: paciente.direccion.ciudad }
      : null;
    return dto;
  }

  static desdeLista(pacientes: Paciente[]): PacienteResponseDto[] {
    return pacientes.map(PacienteResponseMapper.desde);
  }
}
