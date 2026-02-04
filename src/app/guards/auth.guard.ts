import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
const token = (localStorage.getItem('token') || '').trim();

  if (token) {
    return true;
  }

  router.navigate(['/login'], { replaceUrl: true });
  return false;
};
