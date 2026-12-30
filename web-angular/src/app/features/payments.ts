import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BankService } from '../core/bank.service';
import { BankStore } from '../core/bank.store';
import { errorMessage } from '../core/errors';
import { DayPipe, MoneyPipe } from '../core/format';
import { jumpTo } from '../shared/anchor';

@Component({
  selector: 'app-payments',
  imports: [RouterLink, DayPipe, MoneyPipe],
  template: `
    <div class="narrow">
      <header class="area-head">
        <h2>Central de Pagamentos</h2>
        <p class="muted">
          Pagar um boleto desta lista grava no ledger. Débito automático e o limite de R$ 50.000,00
          são vitrine.
        </p>
      </header>
      <article class="panel card-grid">
        <div>
          <div class="label">Saldo disponível</div>
          <p class="amount medium">
            {{ store.checking() ? (store.checking()!.balance | money) : '—' }}
          </p>
          <p class="muted">Conta corrente · agência 0001</p>
        </div>
        <div>
          <div class="label">Agendamentos em aberto</div>
          <p class="amount due">− {{ store.openTotal() | money }}</p>
          <p class="muted">Boletos desta lista ainda não pagos</p>
        </div>
      </article>
      <section class="quick gap-top">
        <a href="#boletos-abertos" (click)="jumpTo($event, 'boletos-abertos')"
          ><span class="qi">▤</span>Pagamento</a
        >
        <a routerLink="/app/pix"><span class="qi">↗</span>Pix</a>
        <a routerLink="/app/cartoes"><span class="qi">▭</span>Pagar fatura</a>
        <button
          type="button"
          (click)="
            message.set('A agenda DDA é vitrine. Só os boletos da lista abaixo podem ser pagos.')
          "
        >
          <span class="qi">▦</span>Agenda DDA
        </button>
      </section>
      <article class="panel" id="boletos-abertos">
        <div class="field-row">
          <strong>Boletos em aberto</strong>
          <span class="pill live">{{ store.openBoletos().length }} para pagar</span>
        </div>
        <p class="muted">Emitidos dentro do Vortex Bank. A linha não quita boleto de fora.</p>
        @for (boleto of store.openBoletos(); track boleto.id) {
          <div class="tx">
            <span
              ><strong>{{ boleto.beneficiary }}</strong
              ><br /><small>Vencimento {{ boleto.dueDate | day }}</small></span
            >
            <span class="right"
              ><strong>{{ boleto.amount | money }}</strong
              ><br /><button
                class="chip"
                type="button"
                [disabled]="busy()"
                (click)="pay(boleto.line)"
              >
                Pagar
              </button></span
            >
          </div>
        } @empty {
          <p class="muted">Nenhum boleto em aberto.</p>
        }
        @if (message()) {
          <p role="status">{{ message() }}</p>
        }
      </article>
      <article class="panel gap-top">
        <div class="field-row">
          <strong>Contas em débito automático</strong><span class="pill">Simulado</span>
        </div>
        <div class="info-grid">
          @for (debit of autoDebit; track debit.name) {
            <div class="key-box">
              <span
                ><strong>{{ debit.name }}</strong
                ><br /><small class="muted">{{ debit.when }}</small></span
              ><span class="pill live">✓</span>
            </div>
          }
        </div>
      </article>
      <article class="panel gap-top">
        <div class="field-row">
          <strong>Limite de pagamento</strong><span class="pill">Simulado</span>
        </div>
        <div class="limit-line">
          <span>Teto ilustrativo de boletos no dia</span><strong>R$ 50.000,00</strong>
        </div>
        <div class="bar"><span [style.width.%]="70"></span></div>
        <p class="muted">
          O ledger não aplica esse teto. Ele só recusa quando o saldo da corrente não cobre o
          boleto.
        </p>
      </article>
    </div>
  `,
  styles: '.right { text-align: right; }',
})
export class Payments {
  private readonly bank = inject(BankService);
  protected readonly store = inject(BankStore);
  protected readonly jumpTo = jumpTo;
  protected readonly message = signal('');
  protected readonly busy = signal(false);
  protected readonly autoDebit = [
    { name: 'Enel Energia', when: 'Débito ilustrativo todo dia 15' },
    { name: 'Sabesp Água', when: 'Débito ilustrativo todo dia 18' },
    { name: 'Fibra Internet', when: 'Débito ilustrativo todo dia 22' },
  ];

  protected async pay(line: string) {
    this.busy.set(true);
    try {
      await this.bank.payBoleto(line);
      this.message.set('Boleto pago. O valor saiu da conta corrente.');
      await this.store.load();
    } catch (caught) {
      this.message.set(errorMessage(caught, 'Não pagou.'));
    } finally {
      this.busy.set(false);
    }
  }
}
