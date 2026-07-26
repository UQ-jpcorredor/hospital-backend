import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

/** DTO para abrir una nueva Historia Clínica. */
export class AbrirHistoriaClinicaRequestDto {
  @IsUUID('4', { message: 'pacienteId debe ser un UUID válido.' })
  pacienteId: string;
}

/** DTO para agregar una entrada a una Historia Clínica existente. */
export class AgregarEntradaRequestDto {
  @IsString()
  @IsNotEmpty({ message: 'El diagnóstico no puede estar vacío.' })
  diagnostico: string;

  @IsString()
  @IsNotEmpty({ message: 'Las notas no pueden estar vacías.' })
  notas: string;

  @IsUUID('4', { message: 'medicoId debe ser un UUID válido.' })
  medicoId: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  receta?: string;
}
