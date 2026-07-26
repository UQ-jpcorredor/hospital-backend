import { Medico } from '../../../domain/medico.entity';

/**
 * Response DTO: MedicoResponseDto
 *
 * Define exactamente qué campos se exponen en las respuestas HTTP.
 * Desacoplado del modelo de dominio interno.
 */
export class MedicoResponseDto {
  id: string;
  nombre: string;
  numeroDocumento: string;
  especialidad: string;
  numeroRegistroMedico: string;
}

/**
 * Mapper de respuesta HTTP.
 * Traduce el Aggregate Root Medico → MedicoResponseDto.
 */
export class MedicoResponseMapper {
  static desde(medico: Medico): MedicoResponseDto {
    const dto = new MedicoResponseDto();
    dto.id = medico.id;
    dto.nombre = medico.nombre;
    dto.numeroDocumento = medico.numeroDocumento.valor;
    dto.especialidad = medico.especialidad;
    dto.numeroRegistroMedico = medico.numeroRegistroMedico;
    return dto;
  }

  static desdeLista(medicos: Medico[]): MedicoResponseDto[] {
    return medicos.map(MedicoResponseMapper.desde);
  }
}
