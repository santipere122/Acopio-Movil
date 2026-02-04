import { Routes } from '@angular/router';
import { AdminTabsPage } from './admin-tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: AdminTabsPage,
    children: [
      {
        path: 'acopios',
        loadComponent: () =>
          import('../pages/admin-acopios/admin-acopios.page').then(m => m.AdminAcopiosPage),
      },
      {
        path: 'inicio-dia',
        loadComponent: () =>
          import('../pages/admin-inicio-dia/admin-inicio-dia.page').then(m => m.AdminInicioDiaPage),
      },
      {
        path: '',
        redirectTo: 'acopios',
        pathMatch: 'full',
      },
    ],
  },
];
