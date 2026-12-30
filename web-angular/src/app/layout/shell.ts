import { Component, DestroyRef, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { BankStore } from '../core/bank.store';
import { InitialsPipe } from '../core/format';
import { SessionStore } from '../core/session.store';
import { Shield } from '../shared/shield';

const fontSteps = [15, 17, 19];

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, Shield, InitialsPipe],
  providers: [BankStore],
  template: `
    <div class="app-shell">
      <aside class="sider">
        <a class="sider-brand" routerLink="/app"
          ><span class="mark-box small"><app-shield light /></span> Vortex Bank</a
        >
        <nav aria-label="Conta">
          @for (item of nav; track item.to) {
            <a
              [routerLink]="item.to"
              routerLinkActive="active"
              ariaCurrentWhenActive="page"
              [routerLinkActiveOptions]="{ exact: item.to === '/app' }"
              >{{ item.label }}</a
            >
          }
        </nav>
        @if (session.user(); as user) {
          <div class="sider-user">
            <span class="avatar">{{ user.name | initials }}</span>
            <span
              ><strong>{{ user.name }}</strong
              ><br /><small class="muted"
                >Ag 0001 · {{ store.checking()?.number ?? '—' }}</small
              ></span
            >
          </div>
        }
        <button class="button-ghost" type="button" (click)="leave()">Sair</button>
      </aside>
      <div class="workspace">
        <header class="topbar">
          <span>{{ heading() }}</span>
          <div class="pills">
            <span class="pill live">Ledger conectado</span>
            <button class="pill" type="button" (click)="nextFont()">A+ Fonte</button>
            <a class="pill" href="/swagger" target="_blank" rel="noreferrer">Swagger</a>
          </div>
        </header>
        <main id="conteudo">
          @if (store.error()) {
            <p class="error" role="alert">{{ store.error() }}</p>
          }
          <router-outlet />
        </main>
      </div>
      <nav class="bottom" aria-label="Atalhos">
        <a routerLink="/app" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }"
          >Início</a
        >
        <a routerLink="/app/pix" routerLinkActive="active">Pix</a>
        <a routerLink="/app/extrato" routerLinkActive="active">Extrato</a>
        <a routerLink="/app/cartoes" routerLinkActive="active">Cartões</a>
        <a routerLink="/app/mais" routerLinkActive="active">Mais</a>
      </nav>
    </div>
  `,
})
export class Shell {
  protected readonly session = inject(SessionStore);
  protected readonly store = inject(BankStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly nav = [
    { to: '/app', label: 'Início' },
    { to: '/app/pix', label: 'Central Pix' },
    { to: '/app/extrato', label: 'Extrato' },
    { to: '/app/boletos', label: 'Central de Pagamentos' },
    { to: '/app/cartoes', label: 'Central de Cartões' },
    { to: '/app/investimentos', label: 'Vortex Invest' },
    { to: '/app/perfil', label: 'Meu perfil e ajustes' },
  ];

  protected readonly heading = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(
        () =>
          (this.route.snapshot.firstChild?.data['heading'] as string) ?? 'Vortex Bank · Simulado',
      ),
    ),
  );

  private readonly fontStep = signal(Number(sessionStorage.getItem('vb-font') ?? 0));

  constructor() {
    void this.store.load();
    effect(() => {
      const step = this.fontStep();
      const safe = Number.isInteger(step) && step >= 0 && step < fontSteps.length ? step : 0;
      document.documentElement.style.fontSize = `${fontSteps[safe]}px`;
      sessionStorage.setItem('vb-font', String(safe));
    });
    inject(DestroyRef).onDestroy(() => (document.documentElement.style.fontSize = ''));
  }

  protected nextFont() {
    this.fontStep.update((step) => (step + 1) % fontSteps.length);
  }

  protected async leave() {
    // Só sai da tela depois de o servidor revogar o cookie; um recarregamento antes disso reabriria a sessão.
    await this.session.logout();
    await this.router.navigateByUrl('/');
  }
}
