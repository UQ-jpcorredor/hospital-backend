---
name: api-guidelines
description: Usar al crear o modificar cualquier controlador REST, DTO, endpoint o validación de entrada/salida HTTP. Consulta antes de exponer cualquier dato de dominio al exterior o de definir una ruta nueva.
---

# Guías de API (capa HTTP)

## Rol del controlador

El controlador es un adaptador de entrada (driving adapter, ver skill `hexagonal`). Su única
responsabilidad es: recibir la petición HTTP, validarla con un DTO, invocar el caso de uso
correspondiente, y transformar el resultado en una respuesta HTTP. **No contiene lógica de
negocio.**

```typescript
// infrastructure/http/pacientes.controller.ts
@Controller('pacientes')
export class PacientesController {
  constructor(
    private readonly registrarPaciente: RegistrarPacienteUseCase,
    private readonly buscarPaciente: BuscarPacienteUseCase,
  ) {}

  @Post()
  async crear(@Body() dto: CrearPacienteRequestDto): Promise<PacienteResponseDto> {
    const paciente = await this.registrarPaciente.ejecutar(dto);
    return PacienteResponseMapper.desde(paciente);
  }

  @Get(':id')
  async obtener(@Param('id') id: string): Promise<PacienteResponseDto> {
    const paciente = await this.buscarPaciente.ejecutar(id);
    return PacienteResponseMapper.desde(paciente);
  }
}
```

## DTOs: nunca exponer entidades de dominio directamente

Toda entrada y salida HTTP pasa por un DTO explícito. Nunca se retorna una instancia de
`Paciente` (entidad de dominio) directamente como JSON — eso acopla el contrato HTTP a la
estructura interna del dominio, y cualquier cambio de modelo rompería la API.

- **Request DTO:** valida forma y tipos de la entrada (`class-validator`).
- **Response DTO:** define exactamente qué campos se exponen (puede ser menos que la entidad).
- **Mapper de respuesta:** traduce entidad de dominio → Response DTO.

```typescript
// infrastructure/http/dto/crear-paciente-request.dto.ts
export class CrearPacienteRequestDto {
  @IsString() @IsNotEmpty()
  nombre: string;

  @IsString() @Matches(/^\d{6,10}$/)
  numeroDocumento: string;
}
```

## Manejo de errores de dominio → códigos HTTP

Las excepciones de dominio (ej. `PacienteYaRegistradoError`, `CitaYaCanceladaError`) no deben
filtrarse como error 500 genérico. Se traducen a códigos HTTP apropiados mediante un
`ExceptionFilter` centralizado:

```typescript
// infrastructure/http/filters/domain-exception.filter.ts
@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();
    const status = exception instanceof ConflictoDeNegocioError ? 409 : 400;
    response.status(status).json({ mensaje: exception.message });
  }
}
```

## Convenciones REST del proyecto

- Rutas en plural, en español no es necesario aquí ya que son rutas técnicas, pero los recursos
  reflejan el dominio: `/pacientes`, `/citas`, `/historias-clinicas`, `/facturas`.
- Verbos HTTP estándar: `POST` crear, `GET` consultar, `PATCH` actualizar parcialmente
  (ej. `PATCH /citas/:id/confirmar` para una transición de estado explícita del agregado).
- Códigos de estado: `201` al crear, `200` al consultar/actualizar, `404` si no existe,
  `409` si viola una regla de negocio (conflicto), `400` si falla validación de forma.
- Versionado: no es necesario para el alcance de esta prueba; omitir `/v1/` salvo que se pida.

## Qué NO hacer

- No inyectar el Repository directamente en el controlador — siempre a través del caso de uso.
- No hacer validaciones de negocio (ej. "el documento no puede estar duplicado") en el DTO;
  el DTO solo valida forma. La regla de negocio vive en el dominio.
