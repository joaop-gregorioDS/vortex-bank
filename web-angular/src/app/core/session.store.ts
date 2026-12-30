import { HttpClient, HttpContext, HttpContextToken } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Session, User } from './models';

/** Chamadas de autenticação não levam Bearer nem tentam renovar no 401. */
export const ANONYMOUS = new HttpContextToken(() => false);
const anonymous = () => ({ context: new HttpContext().set(ANONYMOUS, true) });

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly current = signal<User | null>(null);
  private accessToken: string | null = null;
  private pending: Promise<boolean> | null = null;
  /** Muda em login e logout, para uma renovação atrasada não ressuscitar a sessão. */
  private epoch = 0;

  readonly user = this.current.asReadonly();
  token() {
    return this.accessToken;
  }

  /**
   * O refresh token é rotativo e a reutilização revoga a família inteira.
   * Por isso só há uma renovação por vez: na aba (promessa) e entre abas (Web Locks).
   */
  refresh(): Promise<boolean> {
    this.pending ??= this.exclusive(() => this.renew()).finally(() => (this.pending = null));
    return this.pending;
  }

  private exclusive(task: () => Promise<boolean>): Promise<boolean> {
    if (!globalThis.navigator?.locks) return task();
    return navigator.locks.request('vortex-bank-refresh', task) as Promise<boolean>;
  }

  private async renew() {
    const epoch = this.epoch;
    try {
      const session = await firstValueFrom(
        this.http.post<Session>('/api/auth/refresh', null, anonymous()),
      );
      if (epoch !== this.epoch) return false;
      this.open(session);
      return true;
    } catch {
      return false;
    }
  }

  login(email: string, password: string) {
    return this.enter('/api/auth/login', { email, password });
  }

  register(name: string, email: string, cpf: string, password: string) {
    return this.enter('/api/auth/register', { name, email, cpf, password });
  }

  private async enter(url: string, body: object) {
    const session = await firstValueFrom(this.http.post<Session>(url, body, anonymous()));
    this.epoch++;
    this.accessToken = session.accessToken;
    try {
      await firstValueFrom(
        this.http.post('/api/transactions/me/provision', { name: session.name, cpf: session.cpf }),
      );
    } catch (caught) {
      await this.logout();
      throw caught;
    }
    this.open(session);
  }

  private open({ accessToken, userId, name, email, cpf }: Session) {
    this.accessToken = accessToken;
    this.current.set({ userId, name, email, cpf });
  }

  private clear() {
    this.epoch++;
    this.accessToken = null;
    this.current.set(null);
  }

  async logout() {
    this.clear();
    await firstValueFrom(this.http.post('/api/auth/logout', null, anonymous())).catch(
      () => undefined,
    );
  }

  expire() {
    this.clear();
    void this.router.navigateByUrl('/entrar');
  }
}
