import { Component, signal } from '@angular/core';
import { MoneyPipe } from '../core/format';

@Component({
  selector: 'app-invest',
  imports: [MoneyPipe],
  template: `
    <header class="area-head row-between">
      <div>
        <h2>Vortex Invest</h2>
        <p class="muted">
          Módulo didático. Simulação de CDB a 104% do CDI. Não aplica saldo em conta.
        </p>
      </div>
      <button class="button" type="button" (click)="noApply()">Novo aporte</button>
    </header>
    <article class="panel">
      <div class="stat3 first">
        <div class="stat-box">
          <small class="muted">PATRIMÔNIO ILUSTRATIVO</small
          ><strong class="credit">R$ 45.890,20</strong
          ><small class="credit">+ R$ 480,20 neste cenário</small>
        </div>
        <div class="stat-box">
          <small class="muted">REFERÊNCIA</small><strong>104% do CDI</strong
          ><small class="muted">Taxa de vitrine</small>
        </div>
        <div class="stat-box">
          <small class="muted">LIQUIDEZ IMEDIATA (D+0)</small
          ><strong class="brand">R$ 25.000,00</strong
          ><small class="muted">Resgate ilustrativo</small>
        </div>
      </div>
      <div class="field-row gap-top">
        <span class="muted">Alocação da carteira</span
        ><span>65% renda fixa · 20% Tesouro · 15% fundos</span>
      </div>
      <div class="alloc"><span class="a"></span><span class="b"></span><span class="c"></span></div>
    </article>
    <h3>Produtos de renda fixa e títulos</h3>
    <section class="products">
      @for (product of products; track product.name) {
        <article class="panel">
          <div class="field-row">
            <strong>{{ product.name }}</strong
            ><span class="pill">{{ product.tag }}</span>
          </div>
          <p class="muted">{{ product.detail }}</p>
          <div class="field-row">
            <span class="muted">{{ product.extra }}</span
            ><button class="button" type="button" (click)="noApply()">Investir</button>
          </div>
        </article>
      }
    </section>
    <article class="panel gap-top">
      <strong>Simulador de rendimento em 12 meses</strong>
      <div class="field-row gap-top-sm">
        <span>Valor do aporte simulado</span><strong>{{ deposit() | money }}</strong>
      </div>
      <input
        type="range"
        min="1000"
        max="50000"
        step="500"
        aria-label="Valor do aporte simulado"
        [value]="deposit()"
        (input)="deposit.set(+$any($event.target).value)"
      />
      <div class="products">
        <div class="stat-box">
          <small class="muted">Neste cenário (104% do CDI)</small
          ><strong class="credit">{{ deposit() * 1.1144 | money }}</strong>
        </div>
        <div class="stat-box">
          <small class="muted">Na poupança antiga, só para comparar</small
          ><strong>{{ deposit() * 1.0617 | money }}</strong>
        </div>
      </div>
      @if (notice()) {
        <p class="note" role="status">{{ notice() }}</p>
      }
    </article>
  `,
  styles: `
    h3 {
      margin: 22px 0 10px;
    }
    .first {
      margin-top: 0;
    }
    .brand {
      color: var(--primary);
    }
    .a {
      width: 65%;
      background: var(--rose);
    }
    .b {
      width: 20%;
      background: var(--primary);
    }
    .c {
      width: 15%;
      background: #8f0024;
    }
    input[type='range'] {
      width: 100%;
      accent-color: var(--primary);
      padding: 0;
    }
  `,
})
export class Invest {
  protected readonly deposit = signal(10000);
  protected readonly notice = signal('');
  protected readonly products = [
    {
      name: 'CDB Liquidez Diária',
      detail: '104% do CDI · resgate ilustrativo em D+0',
      tag: 'FGC',
      extra: 'Aplicação mínima: R$ 100,00',
    },
    {
      name: 'LCA Sustentabilidade Agro',
      detail: '98% do CDI · isento de IR na vitrine',
      tag: 'Isento',
      extra: 'Vencimento ilustrativo: 12 meses',
    },
    {
      name: 'Tesouro Selic 2029',
      detail: 'Selic + 0,15% ao ano',
      tag: 'Tesouro',
      extra: 'Aplicação mínima: R$ 150,00',
    },
    {
      name: 'Fundo Vortex Tech',
      detail: 'Rentabilidade ilustrativa em 12 meses: + 24,8%',
      tag: 'Fundo',
      extra: 'Série fictícia, sem custódia',
    },
  ];

  protected noApply() {
    this.notice.set(
      'Este módulo não aplica nem resgata. O saldo da conta corrente permanece o do ledger.',
    );
  }
}
