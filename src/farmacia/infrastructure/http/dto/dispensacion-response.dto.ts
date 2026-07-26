import { Dispensacion, EstadoDeDispensacion } from '../../../domain/dispensacion.entity';

export class DispensacionResponseDto {
  id: string;
  historiaClinicaId: string;
  pacienteId: string;
  medicoId: string;
  receta: string;
  estado: EstadoDeDispensacion;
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
