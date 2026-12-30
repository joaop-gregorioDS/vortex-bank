import { httpResource } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';
import { DayPipe, MoneyPipe } from '../core/format';
import { Receipt } from '../core/models';

@Component({
  selector: 'app-receipt',
  imports: [DayPipe, MoneyPipe],
  template: `
    @if (id() === 'ultimo') {
      <p class="panel">Abra um lançamento do extrato para ver o comprovante.</p>
    } @else if (receipt.error()) {
      <p class="panel">Comprovante não encontrado.</p>
    } @else if (receipt.hasValue()) {
      @let item = receipt.value()!;
      <article class="panel form-card centered">
        <div class="field-row">
          <span class="kicker brand">COMPROVANTE</span>
          <span class="pill live">Liquidado no ledger</span>
        </div>
        <h2 class="page-title">{{ item.description }}</h2>
        <p class="amount">{{ item.amount | money }}</p>
        <div class="limit-line">
          <span>Dia útil</span><strong>{{ item.businessDate | day }}</strong>
        </div>
        <div class="limit-line">
          <span>Tipo</span><strong>{{ item.kind }}</strong>
        </div>
        <div class="limit-line">
          <span>Autenticação</span><strong>{{ item.authentication }}</strong>
        </div>
        <p class="note">
          Documento de demonstração da Vortex Software. Não é comprovante da rede real. A liquidação
          ocorreu no livro-razão do Bankcore.
        </p>
      </article>
    } @else {
      <p>Abrindo comprovante…</p>
    }
  `,
  styles: '.brand { color: var(--primary); }',
})
export class ReceiptPage {
  readonly id = input.required<string>();
  protected readonly receipt = httpResource<Receipt>(() =>
    this.id() === 'ultimo'
      ? undefined
      : `/api/transactions/receipts/${encodeURIComponent(this.id())}`,
  );
}
