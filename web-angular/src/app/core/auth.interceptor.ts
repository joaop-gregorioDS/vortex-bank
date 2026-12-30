import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { ANONYMOUS, SessionStore } from './session.store';

const bearer = (request: HttpRequest<unknown>, token: string | null) =>
  token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.context.get(ANONYMOUS) || !request.url.startsWith('/api/')) return next(request);

  const session = inject(SessionStore);
  const sentWith = session.token();
  return next(bearer(request, sentWith)).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401)
        return throwError(() => error);
      // Outra requisição já pode ter renovado enquanto esta estava no ar.
      const renewed =
        session.token() !== sentWith && session.token() ? Promise.resolve(true) : session.refresh();
      return from(renewed).pipe(
        switchMap((ok) => {
          if (!ok) {
            session.expire();
            return throwError(() => error);
          }
          // Uma única repetição; o clone preserva a Idempotency-Key.
          return next(bearer(request, session.token()));
        }),
      );
    }),
  );
};
