import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Cita, EstadoDeCita } from '../../../domain/cita.entity';

class RangoHorarioResponseDto {
  @ApiProperty({ example: '2025-08-10T09:00:00.000Z', description: 'Inicio del rango horario' })
  inicio: string;

  @ApiProperty({ example: '2025-08-10T09:30:00.000Z', description: 'Fin del rango horario' })
  fin: string;
}

export class CitaResponseDto {
  @ApiProperty({ example: 'c3d4e5f6-a7b8-9012-cdef-123456789012', description: 'UUID de la cita' })
  id: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID del paciente' })
  pacienteId: string;

  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', description: 'UUID del médico' })
  medicoId: string;

  @ApiProperty({ type: RangoHorarioResponseDto, description: 'Rango horario de la cita' })
  rangoHorario: { inicio: string; fin: string };

  @ApiProperty({ enum: EstadoDeCita, example: EstadoDeCita.SOLICITADA, description: 'Estado actual de la cita' })
  estado: EstadoDeCita;

  @ApiPropertyOptional({ example: 'Dolor de cabeza recurrente', nullable: true })
  motivoConsulta: string | null;
}

export class CitaResponseMapper {
  static desde(cita: Cita): CitaResponseDto {
    const dto = new CitaResponseDto();
    dto.id = cita.id;
    dto.pacienteId = cita.pacienteId;
    dto.medicoId = cita.medicoId;
    dto.rangoHorario = {
      inicio: cita.rangoHorario.inicio.toISOString(),
      fin: cita.rangoHorario.fin.toISOString(),
    };
    dto.estado = cita.estado;
    dto.motivoConsulta = cita.motivoConsulta ?? null;
    return dto;
  }

  static desdeLista(citas: Cita[]): CitaResponseDto[] {
    return citas.map(CitaResponseMapper.desde);
  }
}
