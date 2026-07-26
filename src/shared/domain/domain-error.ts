/**
 * Clase base para todos los errores de dominio del sistema.
 * Los errores de dominio representan violaciones de reglas de negocio,
 * no errores técnicos. El DomainExceptionFilter los intercepta y
 * los traduce a códigos HTTP apropiados (400, 404, 409).
 */
export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    // Necesario en TypeScript para que instanceof funcione correctamente
    // cuando se extiende una clase nativa como Error.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
