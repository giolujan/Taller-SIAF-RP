import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, computed, signal } from '@angular/core';

import { ButtonComponent } from '../../../../../../shared/ui/button/button.component';
import { SideNavComponent } from '../../../../../../shared/ui/side-nav/side-nav.component';

/** Comparación de la columna «Variación»: (b) vs (a), (c) vs (b) o (d) vs (c). */
export type ComparacionVariacion = 'b-a' | 'c-b' | 'd-c';

export interface ConfigVariaciones {
  comparacion: ComparacionVariacion;
  /** Muestra el ícono de tendencia cuando la variación supera el umbral (±15 %). */
  resaltar: boolean;
}

export const CONFIG_VARIACIONES_POR_DEFECTO: ConfigVariaciones = { comparacion: 'b-a', resaltar: true };

/** Opciones del grupo «Variación», con sus llamadas (a)…(d) como superíndice. */
export const OPCIONES_COMPARACION: { value: ComparacionVariacion; objetivo: string; llamadaObjetivo: string; base: string; llamadaBase: string }[] = [
  { value: 'b-a', objetivo: 'Año 2027', llamadaObjetivo: '(b)', base: 'Promedio anual', llamadaBase: '(a)' },
  { value: 'c-b', objetivo: 'Año 2028', llamadaObjetivo: '(c)', base: 'Año 2027', llamadaBase: '(b)' },
  { value: 'd-c', objetivo: 'Año 2029', llamadaObjetivo: '(d)', base: 'Año 2028', llamadaBase: '(c)' },
];

/**
 * Panel «Variaciones» (Figma CEL-005 node 7756:517048): se abre con el botón Variaciones (`query_stats`) del buscador
 * de la tabla de la solicitud. Elige la comparación con la que se calcula la columna «Variación» y si se resalta la
 * que supera el umbral. Lo marcado es un borrador: «Aceptar» (habilitado solo si cambió algo) lo aplica y cierra;
 * «Restaurar» vuelve a los valores por defecto sin cerrar; la X cierra sin aplicar.
 */
@Component({
  selector: 'siaf-estimacion-ingresos-variaciones-panel',
  standalone: true,
  imports: [ButtonComponent, SideNavComponent],
  template: `
    <siaf-side-nav title="Variaciones" [open]="open" [floating]="true" [showFooter]="false" (closed)="closed.emit()">
      <div class="flex min-h-full flex-col">
      <div class="flex flex-col gap-siaf-md">
        <p class="m-0 rounded-siaf-md bg-[var(--sys-color-bg-surfaces-surface-low)] p-siaf-md text-xs leading-normal text-[var(--sys-color-text-neutral-medium)]">
          Seleccione la comparación que se utilizará para calcular y visualizar las variaciones.
        </p>

        <fieldset class="m-0 flex flex-col gap-siaf-md border-0 p-0">
          <legend class="mb-siaf-md p-0 text-[11px] font-medium uppercase leading-normal tracking-[0.66px] text-[var(--sys-color-text-neutral-medium)]">Variación</legend>
          <div class="flex flex-col">
            @for (opcion of opciones; track opcion.value) {
              <label class="flex min-h-12 cursor-pointer items-center gap-siaf-md rounded-siaf-md px-siaf-md py-siaf-sm text-sm leading-normal text-[var(--sys-color-text-neutral-medium)] hover:bg-[var(--sys-color-bg-states-light-hover)]">
                <input
                  class="size-5 shrink-0 cursor-pointer accent-brand-primary"
                  type="radio"
                  name="comparacion-variacion"
                  [value]="opcion.value"
                  [checked]="comparacion() === opcion.value"
                  (change)="comparacion.set(opcion.value)"
                />
                <span>
                  {{ opcion.objetivo }} <sup class="text-[9px]">{{ opcion.llamadaObjetivo }}</sup>
                  vs {{ opcion.base }} <sup class="text-[9px]">{{ opcion.llamadaBase }}</sup>
                </span>
              </label>
            }
          </div>
        </fieldset>

        <hr class="m-0 border-0 border-t border-[var(--sys-color-divider-default)]" />

        <label class="flex min-h-12 cursor-pointer items-center gap-siaf-md rounded-siaf-md px-siaf-md py-siaf-sm text-[var(--sys-color-text-neutral-medium)] hover:bg-[var(--sys-color-bg-states-light-hover)]">
          <input
            class="size-[18px] shrink-0 cursor-pointer accent-brand-primary"
            type="checkbox"
            aria-describedby="variaciones-resaltar-ayuda"
            [checked]="resaltar()"
            (change)="resaltar.set($any($event.target).checked)"
          />
          <span class="flex flex-col gap-siaf-xxs">
            <span class="text-sm leading-normal">RESALTAR VARIACIONES ±{{ umbral }} %</span>
            <span class="text-[10px] leading-normal" id="variaciones-resaltar-ayuda">
              Se mostrará un indicador cuando la variación supere el umbral vigente (±{{ umbral }} %)
            </span>
          </span>
        </label>
      </div>

      <!-- Pie propio: «Restaurar» no cierra el panel (el pie de siaf-side-nav cierra al cancelar). -->
      <footer class="sticky bottom-0 -mx-siaf-md -mb-siaf-md mt-auto flex justify-end gap-siaf-xs bg-[var(--sys-color-bg-surfaces-surface-highest)] px-siaf-md py-siaf-sm" data-variaciones-pie>
        <siaf-button variant="outline" (click)="restaurar()">Restaurar</siaf-button>
        <siaf-button variant="filled" [disabled]="!cambio()" (click)="aceptar()">Aceptar</siaf-button>
      </footer>
      </div>
    </siaf-side-nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstimacionIngresosVariacionesPanelComponent implements OnChanges {
  @Input() open = false;
  @Input() config: ConfigVariaciones = CONFIG_VARIACIONES_POR_DEFECTO;
  @Input() umbral = 15;

  @Output() closed = new EventEmitter<void>();
  @Output() applied = new EventEmitter<ConfigVariaciones>();

  readonly opciones = OPCIONES_COMPARACION;
  readonly comparacion = signal<ComparacionVariacion>(CONFIG_VARIACIONES_POR_DEFECTO.comparacion);
  readonly resaltar = signal(CONFIG_VARIACIONES_POR_DEFECTO.resaltar);
  private readonly aplicada = signal<ConfigVariaciones>(CONFIG_VARIACIONES_POR_DEFECTO);

  /** «Aceptar» solo con algo distinto de lo ya aplicado. */
  readonly cambio = computed(() => this.comparacion() !== this.aplicada().comparacion || this.resaltar() !== this.aplicada().resaltar);

  ngOnChanges(changes: SimpleChanges): void {
    // Al abrir, el borrador parte de lo aplicado.
    if ((changes['open'] && this.open) || changes['config']) {
      this.aplicada.set(this.config);
      this.comparacion.set(this.config.comparacion);
      this.resaltar.set(this.config.resaltar);
    }
  }

  restaurar(): void {
    this.comparacion.set(CONFIG_VARIACIONES_POR_DEFECTO.comparacion);
    this.resaltar.set(CONFIG_VARIACIONES_POR_DEFECTO.resaltar);
  }

  aceptar(): void {
    this.applied.emit({ comparacion: this.comparacion(), resaltar: this.resaltar() });
    this.closed.emit();
  }
}
