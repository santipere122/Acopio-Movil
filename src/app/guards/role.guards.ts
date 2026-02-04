import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

const norm = (v: any) => (v ?? '').toString().trim().toLowerCase();

export const roleGuard = (rolesPermitidos: string[]): CanActivateFn => {
  return () => {
    const router = inject(Router);

    const token = norm(localStorage.getItem('token'));
    const role = norm(localStorage.getItem('role'));

    // si no hay sesión, al login
    if (!token) {
      router.navigate(['/login'], { replaceUrl: true });
      return false;
    }

    // si no hay rol, al login (o podrías mandarlo a tabs)
    if (!role) {
      router.navigate(['/login'], { replaceUrl: true });
      return false;
    }

    // normalizamos por si el backend manda "Administrador"
    const roleCanon =
      role === 'administrador' ? 'admin' : role;

    const permitidosCanon = rolesPermitidos.map(r => (r === 'administrador' ? 'admin' : norm(r)));

    if (permitidosCanon.includes(roleCanon)) return true;

    // si el usuario se mete a una ruta que no le toca, lo mandamos donde corresponde
    if (roleCanon === 'admin') router.navigate(['/admin-tabs'], { replaceUrl: true });
    else router.navigate(['/tabs'], { replaceUrl: true });

    return false;
  };
};
