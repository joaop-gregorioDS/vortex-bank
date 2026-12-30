import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from './session.store';

export const authGuard: CanActivateFn = () =>
  inject(SessionStore).user() ? true : inject(Router).createUrlTree(['/entrar']);
