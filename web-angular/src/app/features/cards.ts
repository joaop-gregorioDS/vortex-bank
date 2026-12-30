import { Component, computed, inject, signal } from '@angular/core';
import { BankService } from '../core/bank.service';
import { BankStore } from '../core/bank.store';
import { errorMessage } from '../core/errors';
import { DayPipe, MoneyPipe, parseAmount } from '../core/format';

@Component({
  selector: 'app-cards',
  imports: [DayPipe, MoneyPipe],
  template: `
    @let credit = store.credit();
    @let debit = debitCard();
    <header class="area-head row-between">
      <div>
        <h2>Gestão de cartões</h2>
        <p class="muted">
          Plásticos do laboratório. Pagar fatura e lançar compra gravam no ledger. O restante é
          vitrine.
        </p>
      </div>
      <span class="pill">Módulo simulado</span>
    </header>
    <section class="card-grid">
      <article class="panel">
        <div class="field-row">
          <strong>Cartão principal</strong><span class="pill live">Ativo</span>
        </div>
        <div class="plastic spaced">
          <div class="row"><span>Vortex</span><span>Crédito</span></div>
          <div class="pan">•••• {{ credit?.pan?.slice(-4) ?? '0000' }}</div>
          <div class="row">
            <span>{{ credit?.holder ?? '—' }}</span
            ><span>{{
              credit?.openInvoiceDue ? 'Vence ' + (credit!.openInvoiceDue! | day) : credit?.expiry
            }}</span>
          </div>
        </div>
        <div class="field-row">
          <span class="muted">Limite utilizado</span
          ><strong>{{ credit?.used ?? 0 | money }} de {{ credit?.limit ?? 0 | money }}</strong>
        </div>
        <div class="bar"><span [style.width.%]="ratio()"></span></div>
        <div class="invoice-strip">
          <span
            ><small class="muted">FATURA</small><br /><strong class="due">{{
              credit?.openInvoiceAmount ?? 0 | money
            }}</strong></span
          >
          @if (credit?.openInvoiceId) {
            <button
              class="button"
              type="button"
              [disabled]="busy()"
              (click)="payInvoice(credit!.openInvoiceId!)"
            >
              Pagar fatura
            </button>
          } @else {
            <span class="pill">Sem fatura aberta</span>
          }
        </div>
        <div class="card-actions">
          <button
            class="button-ghost"
            type="button"
            (click)="
              message.set('Ajustar limite é vitrine. O limite deste cartão continua R$ 5.000,00.')
            "
          >
            Ajustar limite
          </button>
          <button
            class="button-ghost"
            type="button"
            (click)="
              message.set('Bloquear cartão é vitrine. Nenhuma compra foi impedida no ledger.')
            "
          >
            Bloquear cartão
          </button>
        </div>
      </article>
      <article class="panel">
        <div class="field-row">
          <strong>Cartão de débito</strong><span class="pill">Conta corrente</span>
        </div>
        <div class="plastic virtual spaced">
          <div class="row"><span>Vortex</span><span>Débito</span></div>
          <div class="pan">•••• {{ debit?.pan?.slice(-4) ?? '0000' }}</div>
          <div class="row">
            <span>{{ debit?.holder ?? '—' }}</span
            ><span>{{ showCvv() ? 'CVV ' + debit?.cvv : 'CVV oculto' }}</span>
          </div>
        </div>
        <div class="field-row">
          <span class="muted">Débito na conta</span><strong>Saldo da corrente</strong>
        </div>
        <div class="bar"><span [style.width.%]="18"></span></div>
        <div class="invoice-strip">
          <span
            ><small class="muted">COMPRAS NO DÉBITO</small><br /><strong
              >Saem da corrente</strong
            ></span
          >
          <span class="pill">Na hora</span>
        </div>
        <div class="card-actions">
          <button class="button-ghost" type="button" (click)="showCvv.set(!showCvv())">
            {{ showCvv() ? 'Ocultar CVV' : 'Ver dados e CVV' }}
          </button>
          <button
            class="button-ghost"
            type="button"
            (click)="message.set('Gerar novo cartão é vitrine. O número deste plástico não muda.')"
          >
            Gerar novo cartão
          </button>
        </div>
      </article>
    </section>
    <section class="info-grid">
      <article class="panel">
        <strong>Conciliação</strong>
        <p class="muted">Exportar OFX é vitrine. O extrato oficial é o da tela Extrato.</p>
      </article>
      <article class="panel">
        <strong>Seguro</strong>
        <p class="muted">Não há apólice. O cartão só existe dentro do simulador.</p>
      </article>
      <article class="panel">
        <strong>Controle de limites</strong>
        <p class="muted">
          O crédito recusa compra acima de R$ 5.000,00. Isso o ledger aplica de verdade.
        </p>
      </article>
    </section>
    <form class="panel gap-top" (submit)="buy($event)">
      <div class="field-row">
        <strong>Nova compra no ledger</strong><span class="pill live">Grava partida</span>
      </div>
      <div class="card-actions gap-top-sm">
        <label
          >Cartão
          <select name="cardId">
            @for (card of store.home()?.cards ?? []; track card.id) {
              <option [value]="card.id">{{ card.kind }} · {{ card.pan.slice(-4) }}</option>
            }
          </select>
        </label>
        <label
          >Comerciante
          <select name="merchant">
            <option>Mercado</option>
            <option>Combustível</option>
            <option>Farmácia</option>
            <option>Streaming</option>
          </select>
        </label>
      </div>
      <label>Valor<input name="amount" inputmode="decimal" required /></label>
      <button class="button" type="submit" [disabled]="busy()">Lançar compra</button>
      @if (message()) {
        <p role="status">{{ message() }}</p>
      }
    </form>
  `,
  styles: '.spaced { margin: 12px 0; }',
})
export class Cards {
  private readonly bank = inject(BankService);
  protected readonly store = inject(BankStore);
  protected readonly message = signal('');
  protected readonly showCvv = signal(false);
  protected readonly busy = signal(false);
  protected readonly debitCard = computed(() =>
    this.store.home()?.cards.find((card) => card.kind === 'debito'),
  );
  protected readonly ratio = computed(() => {
    const credit = this.store.credit();
    const limit = credit?.limit ?? 0;
    return limit > 0 ? Math.min(100, ((credit?.used ?? 0) / limit) * 100) : 0;
  });

  protected payInvoice(invoiceId: string) {
    return this.run(
      () => this.bank.payInvoice(invoiceId),
      'Fatura paga com a conta corrente.',
      'Não foi possível pagar a fatura.',
    );
  }

  protected buy(event: Event) {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    const amount = parseAmount(String(data.get('amount')));
    if (!(amount > 0)) {
      this.message.set('Informe um valor maior que zero.');
      return;
    }
    void this.run(
      () => this.bank.buy(String(data.get('cardId')), String(data.get('merchant')), amount),
      'Compra lançada no ledger.',
      'Compra recusada.',
    );
  }

  private async run(operation: () => Promise<unknown>, done: string, failed: string) {
    this.busy.set(true);
    try {
      await operation();
      this.message.set(done);
      await this.store.load();
    } catch (caught) {
      this.message.set(errorMessage(caught, failed));
    } finally {
      this.busy.set(false);
    }
  }
}
