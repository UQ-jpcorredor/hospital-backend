---
name: repository-pattern
description: Usar al implementar persistencia para cualquier Aggregate Root — definir el puerto de repositorio en el dominio y su adaptador concreto en infraestructura. Consulta antes de escribir código de acceso a base de datos.
---

# Repository Pattern

## Rol en este proyecto

El Repository es, en la práctica, el adaptador natural del puerto de persistencia dentro de
Hexagonal (ver skill `hexagonal`). No es un patrón aislado: existe para que el dominio pueda
decir "guárdame" o "búscame" sin saber si detrás hay PostgreSQL, un archivo o memoria.

**Regla clave: un Repository persiste y recupera Aggregate Roots completos, nunca entidades
hijas sueltas.** Si necesitas guardar un `ItemDeFactura`, lo haces guardando la `Factura`
completa (el root), no un `ItemDeFacturaRepository` aparte.

## Estructura

```
domain/ports/paciente-repository.port.ts        ← interfaz (el puerto)
infrastructure/persistence/
  ├── paciente-orm.entity.ts                    ← modelo de persistencia (TypeORM)
  ├── paciente.mapper.ts                        ← traduce dominio <-> ORM
  └── typeorm-paciente.repository.ts            ← implementación del puerto (el adaptador)
```

## Por qué existe un Mapper separado

La entidad de dominio (`Paciente`) tiene comportamiento e invariantes; el modelo ORM
(`PacienteOrmEntity`) es una representación plana de columnas de tabla. Mezclarlas acopla el
dominio a decisiones de esquema de base de datos (nombres de columna, tipos SQL), lo cual
rompe la premisa de Hexagonal. El Mapper es el único lugar que conoce ambas representaciones.

```typescript
// infrastructure/persistence/paciente.mapper.ts
export class PacienteMapper {
  static toDomain(orm: PacienteOrmEntity): Paciente {
    return Paciente.reconstruir(orm.id, orm.nombre, new NumeroDocumento(orm.numeroDocumento));
  }
  static toOrm(dominio: Paciente): PacienteOrmEntity {
    const orm = new PacienteOrmEntity();
    orm.id = dominio.id;
    orm.nombre = dominio.nombre;
    orm.numeroDocumento = dominio.numeroDocumento.valor;
    return orm;
  }
}
```

## Caso especial: Historia Clínica

`HistoriaClinica` no usa este Repository convencional — al usar Event Sourcing, su persistencia
es un *Event Store* (guarda el stream de eventos, no el estado final). Ver skill
`event-sourcing` para el detalle. No implementes un `HistoriaClinicaRepositoryPort` igual al de
los demás agregados sin antes revisar ese skill.

## Qué NO hacer

- No crear métodos de Repository que devuelvan DTOs o proyecciones para la UI — eso es
  responsabilidad de la capa de aplicación/infraestructura HTTP, no del Repository de dominio.
- No agregar lógica de negocio dentro del Repository (ej. validar si un paciente puede
  registrarse). Esa lógica va en el Aggregate Root o en el caso de uso.
