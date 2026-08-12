import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService } from './core/i18n.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  private readonly i18n = inject(I18nService);

  constructor() {
    // Keep the document direction in sync with the UI language.
    effect(() => {
      document.documentElement.lang = this.i18n.lang();
      document.documentElement.dir = this.i18n.dir();
    });
  }
}
