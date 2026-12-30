import { HttpErrorResponse } from '@angular/common/http';

export function errorMessage(caught: unknown, fallback = 'Não foi possível concluir.') {
  if (caught instanceof HttpErrorResponse) {
    const message = (caught.error as { message?: unknown } | null)?.message;
    if (typeof message === 'string' && message) return message;
    if (caught.status === 429 || caught.status === 503)
      return 'Muitas tentativas ou serviço ocupado. Aguarde um minuto.';
  }
  return fallback;
}
