---
name: ddd-guidelines
description: Usar antes de crear o modificar cualquier Entity, Value Object o Aggregate Root del dominio. Consulta este skill para decidir si algo es una entidad o un value object, dónde están los límites de un agregado, y cómo expresar invariantes de negocio en el modelo.
---

# Guías tácticas de DDD

## Aggregate Root: quiénes son en este proyecto

Un Aggregate Root es la única puerta de entrada para modificar un conjunto de objetos que deben
mantenerse consistentes entre sí. Nada fuera del agregado debe modificar sus objetos internos
directamente; siempre a través de métodos del root.

Aggregate Roots del proyecto:

- **Paciente** — agregado simple, sin entidades hijas complejas.
- **Medico** — agregado simple.
- **Cita** (bounded context Agenda) — root que controla su propio ciclo de vida
  (`solicitar()`, `confirmar()`, `cancelar()`, `marcarComoAtendida()`). Ninguna otra clase
  cambia el estado de una Cita directamente.
- **HistoriaClinica** (bounded context Historia Clínica) — root más complejo del sistema.
  Contiene `EntradaClinica` como entidades hijas (notas de evolución, diagnósticos). Es el
  único agregado reconstruido vía Event Sourcing (ver skill `event-sourcing`).
- **Factura** (bounded context Facturación) — contiene `ItemDeFactura` como entidades hijas.

**Regla de oro:** un caso de uso nunca modifica dos agregados en la misma transacción salvo que
la consistencia entre ambos pueda ser eventual (resuelta vía evento de dominio). Si crees que
necesitas modificar dos agregados a la vez de forma atómica, probablemente estás dibujando mal
el límite del agregado — consulta antes de implementar.

## Entity vs Value Object: cómo decidir

- **Entity**: tiene identidad propia que persiste en el tiempo, aunque cambien sus atributos.
  Se compara por identidad (id), no por sus valores. Ejemplo: `EntradaClinica` (dos entradas
  con el mismo texto en la misma fecha siguen siendo entradas distintas, cada una con su id).
- **Value Object**: no tiene identidad, se define completamente por sus atributos, es inmutable.
  Se compara por igualdad estructural. Ejemplo: `NumeroDocumento`, `Direccion`, `RangoHorario`,
  `Dinero` (en Factura).

Regla práctica: si la pregunta "¿son estos dos objetos el mismo, aunque tengan atributos
distintos?" tiene sentido, es Entity. Si la pregunta no tiene sentido (dos direcciones iguales
son literalmente la misma dirección), es Value Object.

Value Objects identificados en este proyecto:
- `NumeroDocumento` (Paciente, Medico)
- `RangoHorario` (Cita, disponibilidad de Medico)
- `Dinero` (Factura — evita usar `number` crudo para montos)
- `Diagnostico` (si se modela como código + descripción inmutable dentro de una EntradaClinica)

## Invariantes de negocio: dónde viven

Las reglas de negocio (invariantes) se validan **dentro** del Aggregate Root, nunca en el caso
de uso ni en el controlador. Ejemplo: la regla "una Cita no puede confirmarse si ya está
cancelada" vive en `Cita.confirmar()`, lanzando una excepción de dominio si se viola — no es
un `if` en el `UseCase`.

```typescript
// domain/cita.entity.ts
export class Cita {
  confirmar(): void {
    if (this.estado === EstadoDeCita.CANCELADA) {
      throw new CitaYaCanceladaError(this.id);
    }
    this.estado = EstadoDeCita.CONFIRMADA;
    this.agregarEvento(new CitaConfirmada(this.id, this.pacienteId, this.medicoId));
  }
}
```

## Factory methods

Preferir métodos estáticos de creación (`Paciente.crear(...)`) sobre constructores públicos
directos cuando la creación implica validación o generación de eventos. El constructor puede
quedar privado o protegido; el factory method es el punto de entrada controlado.
