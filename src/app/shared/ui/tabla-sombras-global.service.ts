import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, NgZone, inject } from '@angular/core';

import { medirSombras } from './tabla-scroll';

/** Contenedores de las tablas armadas a mano (`.siaf-table-shell`): las de componente traen su propia sombra. */
const SELECTOR_CONTENEDOR = '.siaf-table-shell';

/**
 * Sombra de las columnas fijas en todas las tablas hechas a mano (corrección general, estilo de Taller-libretas).
 *
 * Vigila el documento y, en cada `.siaf-table-shell`:
 * - marca en cada fila la última celda fija a la izquierda (`siaf-sombra-izq`) y la primera fija a la derecha
 *   (`siaf-sombra-der`), leyendo su `left` / `right` calculados (sirve con clases de Tailwind o con `[style.right.px]`);
 * - mantiene `data-sombra-izq` / `data-sombra-der` del contenedor (`medirSombras`), para que la sombra solo se vea hacia el
 *   lado en que todavía queda contenido por desplazar.
 *
 * El dibujo de la sombra (degradado continuo de 12 px) está en `styles.css`. Se arranca una vez desde `AppComponent`.
 */
@Injectable({ providedIn: 'root' })
export class TablaSombrasGlobalService {
  private readonly documento = inject(DOCUMENT);
  private readonly zona = inject(NgZone);
  private readonly vigilados = new WeakSet<HTMLElement>();
  private iniciado = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.mutaciones?.disconnect());
  }

  private mutaciones?: MutationObserver;

  iniciar(): void {
    if (this.iniciado || typeof MutationObserver === 'undefined' || typeof ResizeObserver === 'undefined') return;
    this.iniciado = true;
    // Fuera de Angular: medir y marcar no cambia el estado de la app, solo clases y atributos del DOM.
    this.zona.runOutsideAngular(() => {
      let pendiente = false;
      this.mutaciones = new MutationObserver(() => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => {
          pendiente = false;
          this.revisar();
        });
      });
      this.mutaciones.observe(this.documento.body, { childList: true, subtree: true });
      this.revisar();
    });
  }

  /** Registra los contenedores nuevos y vuelve a marcar las celdas fijas (las filas cambian al filtrar o editar). */
  private revisar(): void {
    this.documento.querySelectorAll<HTMLElement>(SELECTOR_CONTENEDOR).forEach((contenedor) => {
      if (!this.vigilados.has(contenedor)) {
        this.vigilados.add(contenedor);
        contenedor.addEventListener('scroll', () => medirSombras(contenedor), { passive: true });
        const observador = new ResizeObserver(() => {
          if (!contenedor.isConnected) {
            observador.disconnect();
            return;
          }
          this.marcar(contenedor);
          medirSombras(contenedor);
        });
        observador.observe(contenedor);
        const tabla = contenedor.querySelector('table');
        if (tabla) observador.observe(tabla);
      }
      this.marcar(contenedor);
      medirSombras(contenedor);
    });
  }

  private marcar(contenedor: HTMLElement): void {
    contenedor.querySelectorAll('tr').forEach((fila) => {
      let ultimaIzq: Element | null = null;
      let primeraDer: Element | null = null;
      for (const celda of Array.from(fila.children)) {
        celda.classList.remove('siaf-sombra-izq', 'siaf-sombra-der');
        const estilo = getComputedStyle(celda);
        if (estilo.position !== 'sticky') continue;
        if (estilo.left !== 'auto') ultimaIzq = celda;
        else if (estilo.right !== 'auto' && !primeraDer) primeraDer = celda;
      }
      ultimaIzq?.classList.add('siaf-sombra-izq');
      primeraDer?.classList.add('siaf-sombra-der');
    });
  }
}
