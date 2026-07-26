---
name: naming-and-style
description: Usar al nombrar cualquier clase, archivo, variable, método o al escribir comentarios en el código. Consulta este skill antes de crear un archivo nuevo o una clase nueva para decidir el idioma y el formato correcto según la capa.
---

# Convenciones de nomenclatura y estilo

## Regla de idioma por capa (decisión clave del proyecto)

No se traduce todo a inglés de forma automática. La regla depende de si el nombre pertenece
al **vocabulario del negocio** (Ubiquitous Language de DDD) o al **vocabulario técnico** del patrón:

| Elemento | Idioma | Ejemplo |
|---|---|---|
| Entidades, Value Objects, Aggregate Roots | Español | `Paciente`, `HistoriaClinica`, `NumeroDocumento` |
| Eventos de dominio | Español | `CitaConfirmada`, `RecetaRegistrada` |
| Casos de uso (application layer) | Español + sufijo técnico en inglés | `RegistrarPacienteUseCase`, `ConfirmarCitaUseCase` |
| Puertos (interfaces de dominio) | Español + sufijo técnico | `PacienteRepositoryPort` |
| Adaptadores / infraestructura | Inglés (términos del patrón) | `Repository`, `Controller`, `Module`, `DTO` |
| Nombres de carpetas de capas | Inglés | `domain/`, `application/`, `infrastructure/` |
| Comentarios y JSDoc | Español | Explicaciones de negocio y de decisiones técnicas |
| Nombres técnicos genéricos (`id`, `createdAt`, `deletedAt`) | Inglés | Son metadatos técnicos, no vocabulario de negocio |

**Por qué:** si tradujeras `Paciente` a `Patient` en el código, estarías introduciendo una
traducción que no existe en el lenguaje real del negocio — cualquier documento, conversación
o requerimiento que te den estará en español. Traducir aquí es una fuente de bugs de
entendimiento, no una mejora de "profesionalismo". El código técnico (patrones, capas) sí va
en inglés porque ese es el vocabulario universal del patrón, no del negocio.

## Formato de nombres (aplica en ambos idiomas)

- **Clases, Interfaces, Enums:** PascalCase → `HistoriaClinica`, `EstadoDeCita`
- **Variables, métodos, funciones:** camelCase → `registrarPaciente()`, `numeroDocumento`
- **Constantes verdaderas (inmutables, de configuración):** UPPER_SNAKE_CASE → `MAX_CITAS_POR_DIA`
- **Archivos:** kebab-case, siguiendo la convención de Nest → `paciente.entity.ts`,
  `registrar-paciente.use-case.ts`, `paciente.repository.port.ts`
- **Interfaces de puertos:** sufijo `Port` → `PacienteRepositoryPort`
- **Implementaciones concretas (adaptadores):** prefijo con la tecnología → `TypeOrmPacienteRepository`
- **Casos de uso:** sufijo `UseCase`, verbo en infinitivo + sustantivo → `ConfirmarCitaUseCase`
- **DTOs:** sufijo explícito de dirección → `CrearPacienteRequestDto`, `PacienteResponseDto`
- **Eventos de dominio:** sustantivo + verbo en participio pasado → `CitaConfirmada`, `PacienteRegistrado`

## Comentarios

- Los comentarios de negocio (explicar una regla, un porqué) van en español.
- Los `TODO`, `FIXME` y anotaciones de herramientas (ESLint, etc.) se mantienen en su forma
  estándar en inglés, ya que son convenciones de tooling, no de negocio.
- Evitar comentarios que expliquen "qué hace" el código línea por línea (el código ya lo dice);
  reservar comentarios para el "por qué" de una decisión no obvia.

## Ejemplo combinado

```typescript
// application/registrar-paciente.use-case.ts

/**
 * Caso de uso para registrar un nuevo paciente en el sistema.
 * Valida que el número de documento no exista previamente (regla de negocio).
 */
export class RegistrarPacienteUseCase {
  constructor(private readonly pacienteRepository: PacienteRepositoryPort) {}

  async ejecutar(datos: CrearPacienteRequestDto): Promise<Paciente> {
    const existente = await this.pacienteRepository.buscarPorDocumento(datos.numeroDocumento);
    if (existente) {
      throw new PacienteYaRegistradoError(datos.numeroDocumento);
    }
    const paciente = Paciente.crear(datos);
    await this.pacienteRepository.guardar(paciente);
    return paciente;
  }
}
```
