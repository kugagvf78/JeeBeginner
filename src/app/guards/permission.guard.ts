import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const PermissionGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentUser = authService.getUser();
  if (!currentUser) {
    router.navigate(['/error/401']);
    return false;
  }

  const requiredPermits: number[] = route.data['permitIds'] || [];

  const userPermits: number[] =
    currentUser.role?.split(',').map(Number) || [];

  const hasPermission = requiredPermits.some(permit => userPermits.includes(permit));

  if (!hasPermission) {
    router.navigate(['/error/403']);
    return false;
  }

  return true;
};
