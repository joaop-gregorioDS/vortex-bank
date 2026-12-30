import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BankStore } from '../core/bank.store';
import { DayPipe, InitialsPipe, MoneyPipe, money } from '../core/format';
import { SessionStore } from '../core/session.store';

@Component({
  selector: 'app-overview',
  imports: [RouterLink, DayPipe, InitialsPipe, MoneyPipe],
  template: `
    @if (store.home(); as home) {
      @let name = session.user()?.name ?? '';
      @let credit = store.credit();
      <div class="hello">
        <div class="row-center">
          <span class="avatar-lg">{{ name | initials }}</span>
          <div>
            <h1>Olá, {{ name.split(' ')[0] }}</h1>
            <p class="muted flush">Vortex Bank · Ag 0001 · Cc {{ store.checking()?.number }}</p>
          </div>
        </div>
        <button class="button-ghost" type="button" (click)="hidden.set(!hidden())">
          {{ hidden() ? 'Mostrar' : 'Ocultar' }}
        </button>
      </div>
      <section class="stats">
        <article class="panel">
          <div class="label">Saldo em conta corrente <span class="pill live">Ledger</span></div>
          <p class="amount">{{ show(store.checking()?.balance ?? 0) }}</p>
          <p class="muted">Partidas dobradas ativas · nenhum valor é real</p>
        </article>
        <article class="panel">
          <div class="label">Boletos em aberto <span class="pill">Simulado</span></div>
          <p class="amount due">{{ show(store.openTotal()) }}</p>
          <p class="muted">{{ store.openBoletos().length }} boletos a liquidar neste ambiente</p>
        </article>
      </section>
      <section class="quick">
        <a routerLink="/app/pix"><span class="qi">↗</span>Transferir Pix</a>
        <a routerLink="/app/extrato"><span class="qi">≡</span>Extrato</a>
        <a routerLink="/app/boletos"><span class="qi">▤</span>Pagar boleto</a>
        <a routerLink="/app/investimentos"><span class="qi">%</span>Investimentos</a>
        <a routerLink="/app/cartoes"><span class="qi">▭</span>Cartões</a>
        <a routerLink="/app/comprovante/ultimo"><span class="qi">⌘</span>Comprovante</a>
        <a routerLink="/app/perfil"><span class="qi">☺</span>Perfil</a>
      </section>
      <section class="split">
        <article class="panel">
          <div class="label row-between">
            Extrato recente <a routerLink="/app/extrato">Ver completo</a>
          </div>
          @for (line of home.recent.slice(0, 4); track $index) {
            <a class="tx" [routerLink]="['/app/comprovante', line.journalId]">
              <span
                >{{ line.description }}<br /><small>{{ line.businessDate | day }}</small></span
              >
              <span [class]="line.direction === 'debito' ? 'debit' : 'credit'"
                >{{ line.direction === 'debito' ? '−' : '+' }}
                {{ hidden() ? '••••' : (line.amount | money) }}</span
              >
            </a>
          }
        </article>
        <article class="panel">
          <div class="label">Cartão principal <span class="pill">Simulado</span></div>
          <div class="plastic gap-top-sm">
            <div class="row">
              <span>Vortex</span><span>{{ credit ? 'Crédito' : 'Débito' }}</span>
            </div>
            <div class="pan">•••• {{ credit?.pan?.slice(-4) ?? '0000' }}</div>
            <div class="row">
              <span>{{ name.toUpperCase() }}</span
              ><span>{{
                credit?.openInvoiceDue ? 'Vence ' + (credit!.openInvoiceDue! | day) : credit?.expiry
              }}</span>
            </div>
          </div>
          <p class="muted">
            Fatura {{ credit?.openInvoiceAmount ?? 0 | money }} · usado
            {{ credit?.used ?? 0 | money }}
          </p>
        </article>
      </section>
    } @else if (!store.error()) {
      <p>Carregando saldos…</p>
    }
  `,
})
export class Overview {
  protected readonly store = inject(BankStore);
  protected readonly session = inject(SessionStore);
  protected readonly hidden = signal(false);

  protected show(value: number) {
    return this.hidden() ? 'R$ •••••' : money(value);
  }
}
