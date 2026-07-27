import { ApiProperty } from '@nestjs/swagger';
import { Dispensacion, EstadoDeDispensacion } from '../../../domain/dispensacion.entity';

export class DispensacionResponseDto {
  @ApiProperty({ example: 'a7b8c9d0-e1f2-3456-abcd-567890123456', description: 'UUID de la dispensación' })
  id: string;

  @ApiProperty({ example: 'e5f6a7b8-c9d0-1234-efab-345678901234', description: 'UUID de la historia clínica' })
  historiaClinicaId: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID del paciente' })
  pacienteId: string;

  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', description: 'UUID del médico que prescribió' })
  medicoId: string;

  @ApiProperty({ example: 'Ibuprofeno 400mg cada 8 horas por 5 días', description: 'Texto de la receta médica' })
  receta: string;

  @ApiProperty({ enum: EstadoDeDispensacion, example: EstadoDeDispensacion.PENDIENTE, description: 'Estado de la dispensación' })
  estado: EstadoDeDispensacion;

  @ApiProperty({ example: '2025-08-10T10:15:00.000Z', description: 'Fecha y hora de creación (ISO 8601)' })
  fechaCreacion: string;
}

export class DispensacionResponseMapper {
  static desde(dispensacion: Dispensacion): DispensacionResponseDto {
    const dto = new DispensacionResponseDto();
    dto.id = dispensacion.id;
    dto.historiaClinicaId = dispensacion.historiaClinicaId;
    dto.pacienteId = dispensacion.pacienteId;
    dto.medicoId = dispensacion.medicoId;
    dto.receta = dispensacion.receta;
    dto.estado = dispensacion.estado;
    dto.fechaCreacion = dispensacion.fechaCreacion.toISOString();
    return dto;
  }

  static desdeLista(dispensaciones: Dispensacion[]): DispensacionResponseDto[] {
    return dispensaciones.map(DispensacionResponseMapper.desde);
  }
}
