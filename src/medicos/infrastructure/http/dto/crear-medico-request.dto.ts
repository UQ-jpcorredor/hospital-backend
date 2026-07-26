import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Request DTO: CrearMedicoRequestDto
 *
 * Valida la forma y tipos de la petición POST /medicos.
 * No contiene lógica de negocio — solo validación de forma.
 */
export class CrearMedicoRequestDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede estar vacío.' })
  nombre: string;

  @IsString()
  @Matches(/^\d{6,10}$/, {
    message: 'El número de documento debe contener entre 6 y 10 dígitos numéricos.',
  })
  numeroDocumento: string;

  @IsString()
  @IsNotEmpty({ message: 'La especialidad no puede estar vacía.' })
  @MaxLength(150, { message: 'La especialidad no puede superar 150 caracteres.' })
  especialidad: string;

  @IsString()
  @IsNotEmpty({ message: 'El número de registro médico no puede estar vacío.' })
  @MinLength(4, { message: 'El número de registro médico debe tener al menos 4 caracteres.' })
  @MaxLength(50, { message: 'El número de registro médico no puede superar 50 caracteres.' })
  numeroRegistroMedico: string;
}
