---
name: hexagonal
description: Usar al implementar puertos y adaptadores (arquitectura hexagonal) en el backend — definir interfaces (puertos) en el dominio y sus implementaciones (adaptadores) en infraestructura, para persistencia, mensajería o servicios externos. Consulta antes de conectar el dominio con NestJS, la base de datos o cualquier librería externa.
---

# Arquitectura Hexagonal (Puertos y Adaptadores)

## Regla central

El dominio (`domain/`) no importa **nada** de NestJS, TypeORM, Express, ni ninguna librería de
infraestructura. El dominio define **puertos** (interfaces) que expresan lo que necesita del
mundo exterior; la capa `infrastructure/` provee **adaptadores** que implementan esos puertos
usando tecnología concreta.

Esto existe para que el dominio se pueda testear sin levantar base de datos ni framework
(ver skill `testing`), y para poder cambiar de tecnología (ej. TypeORM por Prisma) sin tocar
una sola línea de lógica de negocio.

## Tipos de puertos en este proyecto

- **Puertos de salida (driven ports):** lo que el dominio necesita del exterior.
  Ejemplo: `PacienteRepositoryPort`, `NotificadorPort` (si se necesitara enviar un email).
  Se definen como interfaces en `domain/ports/`.
- **Puertos de entrada (driving ports):** la forma en que el exterior invoca al dominio.
  En este proyecto, los Casos de Uso (`application/`) cumplen este rol — el controlador HTTP
  invoca un caso de uso, nunca una entidad de dominio directamente.

## Ejemplo de puerto (definido en domain)

```typescript
// domain/ports/paciente-repository.port.ts
export interface PacienteRepositoryPort {
  guardar(paciente: Paciente): Promise<void>;
  buscarPorId(id: string): Promise<Paciente | null>;
  buscarPorDocumento(numeroDocumento: string): Promise<Paciente | null>;
}
```

## Ejemplo de adaptador (implementado en infrastructure)

```typescript
// infrastructure/persistence/typeorm-paciente.repository.ts
@Injectable()
export class TypeOrmPacienteRepository implements PacienteRepositoryPort {
  constructor(@InjectRepository(PacienteOrmEntity) private readonly orm: Repository<PacienteOrmEntity>) {}

  async guardar(paciente: Paciente): Promise<void> {
    const entidad = PacienteMapper.toOrm(paciente);
    await this.orm.save(entidad);
  }
  // ...
}
```

## Wiring en NestJS (inyección de dependencias)

El caso de uso depende de la interfaz (`PacienteRepositoryPort`), no de la implementación.
NestJS resuelve esto con un token de inyección:

```typescript
// application/registrar-paciente.use-case.ts
export const PACIENTE_REPOSITORY = Symbol('PACIENTE_REPOSITORY');

@Injectable()
export class RegistrarPacienteUseCase {
  constructor(@Inject(PACIENTE_REPOSITORY) private readonly repo: PacienteRepositoryPort) {}
}
```

```typescript
// infrastructure/paciente.module.ts
@Module({
  providers: [
    { provide: PACIENTE_REPOSITORY, useClass: TypeOrmPacienteRepository },
    RegistrarPacienteUseCase,
  ],
})
export class PacienteModule {}
```

## Qué NO hacer

- No inyectar `Repository<PacienteOrmEntity>` de TypeORM directamente en un caso de uso.
- No poner decoradores de TypeORM (`@Entity`, `@Column`) en las clases de dominio — el modelo
  de persistencia (`PacienteOrmEntity`) es una clase distinta en `infrastructure/`, con un
  Mapper que traduce entre ambos (ver skill `repository-pattern`).
- No exponer entidades de dominio directamente como respuesta HTTP — eso pasa por un DTO
  en la capa de infraestructura (ver skill `api-guidelines`).
