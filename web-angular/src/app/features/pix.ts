import { Component, computed, inject, input, signal } from '@angular/core';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { BankService } from '../core/bank.service';
import { BankStore } from '../core/bank.store';
import { errorMessage } from '../core/errors';
import { MoneyPipe, parseAmount } from '../core/format';

const knownPeople: Record<string, string> = {
  '39053344705': 'Ana Ribeiro',
  '52998224725': 'Bruno Lima',
  '11144477735': 'Carla Mendes',
};

const simulated: Record<string, string> = {
  'ler-qr': 'Ler QR Code',
  'copia-e-cola': 'Pix Copia e Cola',
  presente: 'Pix de presente',
  'criar-qr': 'Criar QR Code',
  golpe: 'Informar golpe ou fraude',
};

@Component({
  selector: 'app-pix',
  imports: [RouterLink, FormField, MoneyPipe],
  template: `
    <header class="area-head">
      <h2>Central Pix</h2>
      <p class="muted">
        Pix interno entre clientes do Vortex Bank. QR Code, copia e cola e MED são simulação de tela
        e não gravam no ledger.
      </p>
    </header>
    @switch (view()) {
      @case ('menu') {
        <p class="hub-label">PAGAR</p>
        <div class="hub-grid">
          <a class="hub-card" routerLink="/app/pix/enviar"
            ><span class="qi">↗</span
            ><span
              ><strong>Fazer um Pix</strong>
              <p>Transfere no ledger interno por CPF. Debita a origem e credita o destino.</p></span
            ></a
          >
          <a class="hub-card" routerLink="/app/pix/simulado/ler-qr"
            ><span class="qi">▣</span
            ><span
              ><strong>Ler QR Code</strong>
              <p>Simulação. Não lê câmera nem paga um código de fora.</p></span
            ></a
          >
          <a class="hub-card" routerLink="/app/pix/simulado/copia-e-cola"
            ><span class="qi">⌘</span
            ><span
              ><strong>Pix Copia e Cola</strong>
              <p>Simulação. O código colado não liquida no ledger.</p></span
            ></a
          >
          <a class="hub-card" routerLink="/app/pix/simulado/presente"
            ><span class="qi">✦</span
            ><span
              ><strong>Pix de presente <span class="pill">Simulado</span></strong>
              <p>Cartão comemorativo de demonstração. Não envia valor.</p></span
            ></a
          >
        </div>
        <p class="hub-label">RECEBER</p>
        <div class="hub-grid">
          <a class="hub-card" routerLink="/app/pix/simulado/criar-qr"
            ><span class="qi">▣</span
            ><span
              ><strong>Criar QR Code</strong>
              <p>Simulação de cobrança. Não gera um código pagável.</p></span
            ></a
          >
          <a class="hub-card" routerLink="/app/pix/chaves"
            ><span class="qi">◉</span
            ><span
              ><strong>Minhas chaves Pix</strong>
              <p>A chave de CPF desta conta, para outro cliente do laboratório enviar.</p></span
            ></a
          >
        </div>
        <p class="hub-label">CONSULTAR</p>
        <div class="hub-list">
          <a class="hub-card" routerLink="/app/extrato"
            ><span class="qi">≡</span
            ><span
              ><strong>Extrato Pix</strong>
              <p>Lançamentos e comprovantes que de fato passaram pelo ledger.</p></span
            ></a
          >
          <a class="hub-card" routerLink="/app/pix/limites"
            ><span class="qi">▤</span
            ><span
              ><strong>Meus limites Pix</strong>
              <p>Limite diário de R$ 20.000,00 neste simulador. Tarifa zero.</p></span
            ></a
          >
          <a class="hub-card warn" routerLink="/app/pix/simulado/golpe"
            ><span class="qi">!</span
            ><span
              ><strong>Informar golpe ou fraude <span class="pill">Simulado</span></strong>
              <p>Não existe devolução especial aqui. Nenhum estorno é disparado.</p></span
            ></a
          >
        </div>
      }
      @case ('send') {
        <section class="work">
          <form class="panel" novalidate (submit)="send($event)">
            <a class="chip back" routerLink="/app/pix">Voltar à Central</a>
            <div class="field-row gap-top-sm">
              <span class="label">Saldo disponível para Pix</span>
              <span class="pill live">Liquidação imediata</span>
            </div>
            <p class="amount medium">
              {{ store.checking() ? (store.checking()!.balance | money) : '—' }}
            </p>
            <label>Chave Pix do destinatário<input [formField]="fields.key" /></label>
            @if (recipient()) {
              <div class="identified">
                <span
                  ><small class="muted">DESTINATÁRIO</small><br /><strong>{{ recipient() }}</strong
                  ><br /><small class="muted">Vortex Bank · agência 0001</small></span
                >
                <span class="pill live">No simulador</span>
              </div>
            }
            <label
              >Valor da transferência<input [formField]="fields.amount" inputmode="decimal"
            /></label>
            <div class="chips">
              @for (step of steps; track step) {
                <button type="button" class="chip" (click)="add(step)">+ {{ step | money }}</button>
              }
            </div>
            @if (message(); as result) {
              <p [class]="result.ok ? 'credit' : 'error'" role="status">{{ result.text }}</p>
            }
            <button class="button button-wide" type="submit" [disabled]="fields().submitting()">
              Confirmar e transferir Pix
            </button>
          </form>
          <article class="panel">
            <div class="label">O que esta tela faz</div>
            <p class="note">
              Só “Fazer um Pix” grava partidas. As outras opções da central são vitrine e não movem
              saldo.
            </p>
          </article>
        </section>
      }
      @case ('keys') {
        <article class="panel form-card">
          <a class="chip back" routerLink="/app/pix">Voltar à Central</a>
          <div class="field-row gap-top-sm">
            <span class="label">Sua chave Pix</span><span class="pill">CPF</span>
          </div>
          <div class="key-box">
            <span
              ><small class="muted">CHAVE PRIMÁRIA</small><br /><strong>{{
                ownKey() || '—'
              }}</strong></span
            >
            <button type="button" class="chip" [disabled]="!ownKey()" (click)="copy()">
              {{ copied() ? 'Copiada' : 'Copiar' }}
            </button>
          </div>
        </article>
      }
      @case ('limits') {
        <article class="panel form-card">
          <a class="chip back" routerLink="/app/pix">Voltar à Central</a>
          <div class="limit-line"><span>Limite diário</span><strong>R$ 20.000,00</strong></div>
          <div class="limit-line"><span>Tarifa</span><strong>R$ 0,00</strong></div>
          <p class="note">
            Acima desse valor no mesmo dia útil, o ledger recusa o Pix. Não há limite noturno
            separado.
          </p>
        </article>
      }
      @case ('fake') {
        <article class="panel form-card">
          <a class="chip back" routerLink="/app/pix">Voltar à Central</a>
          <h2 class="page-title">{{ topicTitle() }}</h2>
          <span class="pill">Simulado</span>
          <p class="note">
            Esta opção existe para a central parecer completa. Ela não lê QR, não cola payload e não
            estorna valor. O saldo permanece o do ledger.
          </p>
        </article>
      }
    }
  `,
  styles: '.back { display: inline-flex; align-items: center; }',
})
export class Pix {
  /** Vêm da rota: data.view e o parâmetro :topic. */
  readonly view = input<'menu' | 'send' | 'keys' | 'limits' | 'fake'>('menu');
  readonly topic = input<string>();

  private readonly bank = inject(BankService);
  protected readonly store = inject(BankStore);
  protected readonly steps = [1, 10, 50, 100];
  private readonly model = signal({ key: '52998224725', amount: '1.00' });
  protected readonly fields = form(this.model, (path) => {
    required(path.key);
    required(path.amount);
  });
  protected readonly message = signal<{ ok: boolean; text: string } | null>(null);
  protected readonly copied = signal(false);
  protected readonly ownKey = computed(() => this.store.home()?.pixKeys[0]?.value ?? '');
  protected readonly recipient = computed(() => knownPeople[this.model().key.replace(/\D/g, '')]);
  protected readonly topicTitle = computed(() => simulated[this.topic() ?? ''] ?? 'Simulação');

  protected add(step: number) {
    this.model.update((value) => ({
      ...value,
      amount: ((parseAmount(value.amount) || 0) + step).toFixed(2),
    }));
  }

  protected async copy() {
    try {
      await navigator.clipboard.writeText(this.ownKey());
      this.copied.set(true);
    } catch {
      this.copied.set(false);
    }
  }

  protected async send(event: Event) {
    event.preventDefault();
    await submit(this.fields, async () => {
      const { key, amount } = this.model();
      const value = parseAmount(amount);
      if (!(value > 0)) {
        this.message.set({ ok: false, text: 'Informe um valor maior que zero.' });
        return;
      }
      this.message.set(null);
      try {
        const receipt = await this.bank.pix(key.replace(/\D/g, '') || key.trim(), value);
        this.message.set({ ok: true, text: `PIX enviado. ${receipt.authentication}` });
        await this.store.load();
      } catch (caught) {
        this.message.set({ ok: false, text: errorMessage(caught, 'Falha no PIX.') });
      }
    });
  }
}
