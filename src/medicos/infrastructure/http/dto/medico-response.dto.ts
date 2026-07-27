import { ApiProperty } from '@nestjs/swagger';
import { Medico } from '../../../domain/medico.entity';

/**
 * Response DTO: MedicoResponseDto
 *
 * Define exactamente qué campos se exponen en las respuestas HTTP.
 * Desacoplado del modelo de dominio interno.
 */
export class MedicoResponseDto {
  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', description: 'UUID del médico' })
  id: string;

  @ApiProperty({ example: 'Dr. Carlos Ramírez', description: 'Nombre completo' })
  nombre: string;

  @ApiProperty({ example: '87654321', description: 'Número de documento' })
  numeroDocumento: string;

  @ApiProperty({ example: 'Medicina General', description: 'Especialidad médica' })
  especialidad: string;

  @ApiProperty({ example: 'RM-12345', description: 'Número de registro médico' })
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
