import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** DTO para abrir una nueva Historia Clínica. */
export class AbrirHistoriaClinicaRequestDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID del paciente' })
  @IsUUID('4', { message: 'pacienteId debe ser un UUID válido.' })
  pacienteId: string;
}

/** DTO para agregar una entrada a una Historia Clínica existente. */
export class AgregarEntradaRequestDto {
  @ApiProperty({ example: 'Hipertensión arterial grado I', description: 'Diagnóstico del médico' })
  @IsString()
  @IsNotEmpty({ message: 'El diagnóstico no puede estar vacío.' })
  diagnostico: string;

  @ApiProperty({ example: 'Paciente refiere cefalea y mareos desde hace 3 días.', description: 'Notas clínicas de la consulta' })
  @IsString()
  @IsNotEmpty({ message: 'Las notas no pueden estar vacías.' })
  notas: string;

  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', description: 'UUID del médico que atiende' })
  @IsUUID('4', { message: 'medicoId debe ser un UUID válido.' })
  medicoId: string;

  @ApiPropertyOptional({ example: 'Ibuprofeno 400mg cada 8 horas por 5 días', description: 'Receta médica (si aplica)' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  receta?: string;
}
