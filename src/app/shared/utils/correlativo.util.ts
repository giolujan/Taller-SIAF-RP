/**
 * Siguiente correlativo de documentos («0001», «0002»…): el mayor número simple más 1, con 4 dígitos.
 *
 * Solo cuentan los números simples: las modificaciones («0008-0001») y los vacíos se ignoran. Así, borrar documentos no
 * deja el siguiente número desfasado (contar filas sí lo hacía) ni repite uno ya usado.
 */
export function siguienteCorrelativo(numeros: readonly string[]): string {
  const mayor = numeros.reduce((max, numero) => (/^\d+$/.test(numero) ? Math.max(max, Number(numero)) : max), 0);
  return String(mayor + 1).padStart(4, '0');
}
