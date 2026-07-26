import { Paciente, TipoAfiliacion } from '../../../domain/paciente.entity';

/**
 * Response DTO: PacienteResponseDto
 *
 * Define exactamente qué campos se exponen en las respuestas HTTP.
 * Al ser una clase plana (no la entidad de dominio), el contrato HTTP
 * queda desacoplado del modelo interno — cambios en Paciente no rompen
 * automáticamente la API.
 */
export class PacienteResponseDto {
  id: string;
  nombre: string;
  numeroDocumento: string;
  fechaNacimiento: string;
  tipoAfiliacion: TipoAfiliacion;
  telefono: string | null;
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
