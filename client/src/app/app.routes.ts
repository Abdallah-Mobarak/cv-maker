import { Routes } from '@angular/router';
import { BuilderPage } from './builder/builder-page';

export const routes: Routes = [
  {
    path: 'print/:id',
    loadComponent: () => import('./print/print-page').then((m) => m.PrintPage),
  },
  { path: '', component: BuilderPage },
  { path: '**', redirectTo: '' },
];
