import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { HistoriaClinica } from '../../../domain/historia-clinica.entity';

export class EntradaClinicaResponseDto {
  @ApiProperty({ example: 'd4e5f6a7-b8c9-0123-defa-234567890123', description: 'UUID de la entrada' })
  id: string;

  @ApiProperty({ example: '2025-08-10T10:15:00.000Z', description: 'Fecha y hora de la entrada (ISO 8601)' })
  fecha: string;

  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', description: 'UUID del médico' })
  medicoId: string;

  @ApiProperty({ example: 'Hipertensión arterial grado I', description: 'Diagnóstico registrado' })
  diagnostico: string;

  @ApiProperty({ example: 'Paciente refiere cefalea y mareos desde hace 3 días.', description: 'Notas clínicas' })
  notas: string;

  @ApiPropertyOptional({ example: 'Ibuprofeno 400mg cada 8 horas por 5 días', nullable: true, description: 'Receta médica' })
  receta: string | null;
}

export class HistoriaClinicaResponseDto {
  @ApiProperty({ example: 'e5f6a7b8-c9d0-1234-efab-345678901234', description: 'UUID de la historia clínica' })
  id: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID del paciente propietario' })
  pacienteId: string;

  @ApiProperty({ example: 2, description: 'Versión del stream de eventos (número de eventos aplicados)' })
  version: number;

  @ApiProperty({ type: [EntradaClinicaResponseDto], description: 'Entradas clínicas en orden cronológico' })
  entradas: EntradaClinicaResponseDto[];
}

export class HistoriaClinicaResponseMapper {
  static desde(historia: HistoriaClinica): HistoriaClinicaResponseDto {
    const dto = new HistoriaClinicaResponseDto();
    dto.id = historia.id;
    dto.pacienteId = historia.pacienteId;
    dto.version = historia.version;
    dto.entradas = historia.entradas.map((e) => ({
      id: e.id,
      fecha: (e.fecha instanceof Date
        ? e.fecha
        : new Date(e.fecha)
      ).toISOString(),
      medicoId: e.medicoId,
      diagnostico: e.diagnostico,
      notas: e.notas,
      receta: e.receta,
    }));
    return dto;
  }
}
