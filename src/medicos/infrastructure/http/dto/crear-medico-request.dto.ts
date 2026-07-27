import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Request DTO: CrearMedicoRequestDto
 *
 * Valida la forma y tipos de la petición POST /medicos.
 * No contiene lógica de negocio — solo validación de forma.
 */
export class CrearMedicoRequestDto {
  @ApiProperty({ example: 'Dr. Carlos Ramírez', description: 'Nombre completo del médico' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede estar vacío.' })
  nombre: string;

  @ApiProperty({ example: '87654321', description: 'Número de documento (6-10 dígitos)' })
  @IsString()
  @Matches(/^\d{6,10}$/, {
    message: 'El número de documento debe contener entre 6 y 10 dígitos numéricos.',
  })
  numeroDocumento: string;

  @ApiProperty({ example: 'Medicina General', description: 'Especialidad médica (max 150 caracteres)' })
  @IsString()
  @IsNotEmpty({ message: 'La especialidad no puede estar vacía.' })
  @MaxLength(150, { message: 'La especialidad no puede superar 150 caracteres.' })
  especialidad: string;

  @ApiProperty({ example: 'RM-12345', description: 'Número de registro médico (4-50 caracteres)' })
  @IsString()
  @IsNotEmpty({ message: 'El número de registro médico no puede estar vacío.' })
  @MinLength(4, { message: 'El número de registro médico debe tener al menos 4 caracteres.' })
  @MaxLength(50, { message: 'El número de registro médico no puede superar 50 caracteres.' })
  numeroRegistroMedico: string;
}
