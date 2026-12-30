import { httpResource } from '@angular/common/http';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BankStore } from '../core/bank.store';
import {
  MoneyPipe,
  dayTitle,
  kindLabel,
  maskCpf,
  money,
  monthShort,
  whenLabel,
} from '../core/format';
import { Line } from '../core/models';
import { SessionStore } from '../core/session.store';
import { statementView } from './statement-view';

@Component({
  selector: 'app-statement',
  imports: [RouterLink, MoneyPipe],
  template: `
    <section class="work">
      <article class="panel">
        <h2 class="page-title">Extrato</h2>
        <p>Selecione o extrato que deseja detalhar.</p>
        <div class="chips">
          @for (item of store.home()?.accounts ?? []; track item.id) {
            <button
              type="button"
              class="chip"
              [class.selected]="item.id === accountId()"
              [attr.aria-pressed]="item.id === accountId()"
              (click)="choose(item.id)"
            >
              {{ item.kind === 'corrente' ? 'Conta corrente' : 'Poupança' }}
            </button>
          }
        </div>
        <div class="field-row">
          <div class="chips flush">
            <span class="pill">{{ selected().slice(0, 4) || '—' }}</span>
            @for (item of months(); track item) {
              <button
                type="button"
                class="chip"
                [class.selected]="item === selected()"
                [attr.aria-pressed]="item === selected()"
                (click)="month.set(item)"
              >
                {{ monthName(item) }}
              </button>
            }
          </div>
          <button class="button" type="button" [disabled]="!account()" (click)="downloadPdf()">
            Salvar PDF
          </button>
        </div>
        <label
          >Filtrar por
          <input
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            placeholder="Filtrar por..."
          />
        </label>
        @if (statement.error()) {
          <p class="error" role="alert">Não foi possível carregar o extrato.</p>
        }
        @for (group of view().groups; track group.date) {
          <div>
            <div class="day-bar">{{ dayTitle(group.date) }}</div>
            <div class="stmt-line">
              <span>Saldo do dia</span><strong>{{ group.balance | money }}</strong>
            </div>
            @for (line of group.lines; track $index) {
              <a class="stmt-line" [routerLink]="['/app/comprovante', line.journalId]">
                <span>
                  <strong
                    >{{ kindLabel(line.kind) }} ·
                    {{ line.direction === 'debito' ? 'enviado' : 'recebido' }}</strong
                  >
                  <small>{{ whenLabel(line) }} · {{ line.description }}</small>
                </span>
                <strong [class]="line.direction === 'debito' ? 'debit' : 'credit'"
                  >{{ line.direction === 'debito' ? '−' : '+' }} {{ line.amount | money }}</strong
                >
              </a>
            }
          </div>
        } @empty {
          <p class="muted">
            {{ statement.isLoading() ? 'Carregando…' : 'Nenhum lançamento neste mês.' }}
          </p>
        }
        <p class="center">
          <span class="credit">Entradas + {{ view().credits | money }}</span> ·
          <span class="debit">Saídas − {{ view().debits | money }}</span>
        </p>
      </article>
      <aside class="stack">
        <article class="panel">
          <strong>Saldos</strong>
          @let balance = account() ? money(account()!.balance) : '—';
          <div class="limit-line">
            <span>Saldo</span><strong>{{ balance }}</strong>
          </div>
          <div class="limit-line">
            <span>{{ accountName() }}</span
            ><strong>{{ balance }}</strong>
          </div>
          <div class="limit-line">
            <span>Saldo disponível</span><strong>{{ balance }}</strong>
          </div>
          <p class="muted">
            {{ holder() }}<br />CPF {{ cpf() }} · Ag. 0001 · Cc. {{ account()?.number ?? '—' }}
          </p>
        </article>
        <article class="panel">
          <strong>Lançamentos futuros</strong>
          <p class="amount small">{{ 0 | money }}</p>
        </article>
        <article class="panel">
          <strong>Mais opções</strong>
          <button class="hub-card" type="button" [disabled]="!account()" (click)="downloadPdf()">
            <span class="qi">↓</span
            ><span
              ><strong>Salvar extrato em PDF</strong>
              <p>O arquivo sai agrupado por dia, com saldo do dia, descrição e valor.</p></span
            >
          </button>
        </article>
      </aside>
    </section>
  `,
})
export class Statement {
  protected readonly store = inject(BankStore);
  private readonly session = inject(SessionStore);
  protected readonly money = money;
  protected readonly dayTitle = dayTitle;
  protected readonly kindLabel = kindLabel;
  protected readonly whenLabel = whenLabel;

  protected readonly accountId = linkedSignal<string | undefined, string>({
    source: () => this.store.checking()?.id,
    computation: (checking, previous) => previous?.value || checking || '',
  });
  protected readonly month = signal('');
  protected readonly query = signal('');
  protected readonly statement = httpResource<Line[]>(() =>
    this.accountId()
      ? { url: '/api/transactions/statement', params: { accountId: this.accountId() } }
      : undefined,
  );

  private readonly lines = computed(() =>
    this.statement.hasValue() ? this.statement.value() : [],
  );
  protected readonly account = computed(() =>
    this.store.home()?.accounts.find((item) => item.id === this.accountId()),
  );
  protected readonly accountName = computed(() =>
    this.account()?.kind === 'corrente' ? 'Conta corrente' : 'Poupança',
  );
  protected readonly holder = computed(() => this.session.user()?.name ?? '');
  protected readonly cpf = computed(() => maskCpf(this.session.user()?.cpf ?? ''));
  protected readonly months = computed(() =>
    [...new Set(this.lines().map((line) => line.businessDate.slice(0, 7)))].sort(),
  );
  protected readonly selected = computed(() => this.month() || this.months().at(-1) || '');
  protected readonly view = computed(() =>
    statementView(this.lines(), this.account()?.balance ?? 0, this.selected(), this.query()),
  );

  protected choose(id: string) {
    this.accountId.set(id);
    this.month.set('');
  }

  protected monthName(item: string) {
    return monthShort[Number(item.slice(5)) - 1];
  }

  protected async downloadPdf() {
    const account = this.account();
    if (!account) return;
    const view = this.view();
    const { saveStatementPdf } = await import('../core/statement-pdf');
    saveStatementPdf({
      holder: this.holder(),
      cpf: this.cpf(),
      account: this.accountName(),
      number: account.number,
      issuedAt: new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
      credits: `+ ${money(view.credits)}`,
      debits: `- ${money(view.debits)}`,
      groups: view.groups.map((group) => ({
        day: dayTitle(group.date),
        balance: money(group.balance),
        lines: group.lines.map((line) => ({
          when: whenLabel(line),
          title: `${kindLabel(line.kind)} - ${line.direction === 'debito' ? 'Enviado' : 'Recebido'}`,
          detail: line.description,
          amount: `${line.direction === 'debito' ? '-' : '+'} ${money(line.amount)}`,
          debit: line.direction === 'debito',
        })),
      })),
    });
  }
}
