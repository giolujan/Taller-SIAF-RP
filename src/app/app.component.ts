import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { TablaSombrasGlobalService } from './shared/ui/tabla-sombras-global.service';

@Component({
  selector: 'siaf-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  constructor() {
    // Sombra de scroll en las columnas fijas de todas las tablas hechas a mano (`.siaf-table-shell`).
    inject(TablaSombrasGlobalService).iniciar();
  }
}
