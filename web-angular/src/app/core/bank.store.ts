import { Injectable, computed, inject, signal } from '@angular/core';
import { BankService } from './bank.service';
import { errorMessage } from './errors';
import { Home } from './models';

/** Estado da área logada. É fornecido pelo Shell, então some junto com ele ao sair. */
@Injectable()
export class BankStore {
  private readonly bank = inject(BankService);
  readonly home = signal<Home | null>(null);
  readonly error = signal('');
  readonly checking = computed(() =>
    this.home()?.accounts.find((account) => account.kind === 'corrente'),
  );
  readonly credit = computed(() => this.home()?.cards.find((card) => card.kind === 'credito'));
  readonly openBoletos = computed(() =>
    (this.home()?.boletos ?? []).filter((boleto) => boleto.status === 'aberto' && !boleto.mine),
  );
  readonly openTotal = computed(() =>
    this.openBoletos().reduce((sum, boleto) => sum + boleto.amount, 0),
  );

  async load() {
    try {
      this.home.set(await this.bank.home());
      this.error.set('');
    } catch (caught) {
      this.error.set(errorMessage(caught));
    }
  }
}
