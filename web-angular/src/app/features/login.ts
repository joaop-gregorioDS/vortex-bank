import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { errorMessage } from '../core/errors';
import { InitialsPipe } from '../core/format';
import { SessionStore } from '../core/session.store';
import { Shield } from '../shared/shield';

@Component({
  selector: 'app-login',
  imports: [Shield, InitialsPipe],
  template: `
    <main id="conteudo" class="login-screen">
      <section class="login-card">
        <div class="mark-box"><app-shield light /></div>
        <h1>Vortex<span>Bank</span></h1>
        <p class="sub">Web banking de varejo e ledger de partidas dobradas</p>
        <span class="badge">PORTFÓLIO / LABORATÓRIO DE DEMONSTRAÇÃO</span>
        <p class="muted gap-top">Contas de um clique</p>
        <div class="one-click">
          @for (demo of demos; track demo.cpf) {
            <button
              class="persona"
              type="button"
              [disabled]="busy()"
              (click)="enter(demo.email, demo.password)"
            >
              <span class="avatar">{{ demo.name | initials }}</span>
              <span
                ><strong>{{ demo.name }}</strong
                ><small>{{ demo.cpf }}</small></span
              >
            </button>
          }
        </div>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <p class="fine">versão 1.0 · Vortex Software</p>
      </section>
    </main>
  `,
})
export class Login {
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  protected readonly error = signal('');
  protected readonly busy = signal(false);
  // Contas públicas de demonstração, semeadas pelo AuthService.
  protected readonly demos = [
    {
      name: 'Ana Ribeiro',
      email: 'ana.ribeiro@vortexbank.demo',
      password: 'Ana-demo-2026',
      cpf: '390.533.447-05',
    },
    {
      name: 'Bruno Lima',
      email: 'bruno.lima@vortexbank.demo',
      password: 'Bruno-demo-2026',
      cpf: '529.982.247-25',
    },
  ];

  protected async enter(email: string, password: string) {
    this.error.set('');
    this.busy.set(true);
    try {
      await this.session.login(email, password);
      await this.router.navigateByUrl('/app');
    } catch (caught) {
      this.error.set(errorMessage(caught, 'Falha no acesso.'));
    } finally {
      this.busy.set(false);
    }
  }
}
