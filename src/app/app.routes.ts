import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guards';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },

  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.routes').then(m => m.routes),
    canActivate: [authGuard, roleGuard(['chofer'])]
  },

  {
    path: 'admin-tabs',
    loadChildren: () => import('./admin-tabs/admin-tabs.routes').then(m => m.routes),
    canActivate: [authGuard, roleGuard(['admin'])]
  }
];
