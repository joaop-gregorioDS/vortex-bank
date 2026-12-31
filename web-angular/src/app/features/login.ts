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
    <main id="conteudo" class="entry">
      <section class="entry-about" aria-labelledby="about-title">
        <div class="entry-brand">
          <span class="entry-mark"><app-shield light /></span>
          <span><strong>Vortex Bank</strong><small>MVP · VORTEX SOFTWARE</small></span>
        </div>
        <h1 id="about-title">Um ambiente bancário completo, em forma de protótipo.</h1>
        <p>
          O Vortex Bank é um MVP que simula um banco de varejo de ponta a ponta: conta, Pix,
          boleto, cartões, extrato e uma vitrine de investimentos, com as operações gravadas em um
          livro-razão de partidas dobradas.
        </p>
        <ul>
          <li>Rotas de API reais em C# / .NET 10 e ASP.NET Core</li>
          <li>Banco de dados PostgreSQL, com cache em Redis</li>
          <li>Sessão com token assinado (ECDsa P-256) e cookie HttpOnly</li>
          <li>Hospedado em servidor próprio, com Docker e Nginx</li>
        </ul>
        <p class="entry-stack">Angular 22 · C# / .NET 10 · PostgreSQL · Redis</p>
        <p class="entry-links">
          <a href="https://www.vortexsoftware.tech/">Site da Vortex Software</a>
          <a href="https://github.com/joaop-gregorioDS/vortex-bank" target="_blank" rel="noopener noreferrer">Código no GitHub</a>
        </p>
      </section>
      <section class="entry-card" aria-labelledby="enter-title">
        <h2 id="enter-title">Entrar</h2>
        <p class="muted">Escolha um cliente fictício. Um clique abre a conta.</p>
        <div class="entry-people">
          @for (demo of demos; track demo.cpf) {
            <button class="persona" type="button" [disabled]="busy()" (click)="enter(demo.email, demo.password)">
              <span class="avatar">{{ demo.name | initials }}</span>
              <span><strong>{{ demo.name }}</strong><small>CPF {{ demo.cpf }}</small></span>
            </button>
          }
        </div>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <p class="fine">Ambiente de demonstração com dados 100% fictícios. Nenhum valor é real.</p>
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
    { name: 'Ana Ribeiro', email: 'ana.ribeiro@vortexbank.demo', password: 'Ana-demo-2026', cpf: '390.533.447-05' },
    { name: 'Bruno Lima', email: 'bruno.lima@vortexbank.demo', password: 'Bruno-demo-2026', cpf: '529.982.247-25' },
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
