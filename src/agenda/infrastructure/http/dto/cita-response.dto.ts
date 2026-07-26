import { Cita, EstadoDeCita } from '../../../domain/cita.entity';

export class CitaResponseDto {
  id: string;
  pacienteId: string;
  medicoId: string;
  rangoHorario: { inicio: string; fin: string };
  estado: EstadoDeCita;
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
