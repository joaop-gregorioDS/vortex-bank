import { Component, inject, signal } from '@angular/core';
import { BankStore } from '../core/bank.store';
import { InitialsPipe, maskCpf } from '../core/format';
import { SessionStore } from '../core/session.store';

@Component({
  selector: 'app-profile',
  imports: [InitialsPipe],
  template: `
    @if (session.user(); as user) {
      @let cpf = maskCpf(user.cpf);
      <article class="panel head">
        <div class="row-center">
          <span class="avatar-lg big">{{ user.name | initials }}</span>
          <div>
            <h2 class="flush">{{ user.name }} <span class="pill live">Titular</span></h2>
            <p class="muted line">CPF {{ cpf }}</p>
            <p class="muted flush">
              Ag. 0001 · Cc. {{ store.checking()?.number ?? '—' }} · Vortex Bank
            </p>
          </div>
        </div>
        <div class="status">
          <small class="muted">STATUS DA CONTA</small>
          <p class="credit flush">Ativa neste simulador</p>
        </div>
      </article>
      <section class="split gap-top">
        <article class="panel">
          <div class="field-row">
            <strong>Dados cadastrais do titular</strong><span class="pill">Somente leitura</span>
          </div>
          <label>Nome completo<input [value]="user.name" readonly /></label>
          <div class="card-actions">
            <label>CPF do titular<input [value]="cpf" readonly /></label>
            <label
              >Telefone <span class="pill">Simulado</span><input value="(11) 90000-0000" readonly
            /></label>
          </div>
          <label>E-mail<input [value]="user.email" readonly /></label>
          <label
            >Endereço <span class="pill">Simulado</span
            ><input value="Não informado neste laboratório" readonly
          /></label>
          <button
            class="button button-wide"
            type="button"
            (click)="
              notice.set(
                'Nome, CPF e e-mail já são os da conta. Telefone e endereço não são gravados.'
              )
            "
          >
            Salvar alterações cadastrais
          </button>
          @if (notice()) {
            <p class="note" role="status">{{ notice() }}</p>
          }
        </article>
        <div class="stack">
          <article class="panel">
            <strong>Segurança</strong>
            <div class="key-box gap-top-sm">
              <span
                ><strong>Biometria</strong><br /><small class="muted"
                  >Vitrine. Não autentica compra.</small
                ></span
              ><input type="checkbox" checked aria-label="Biometria simulada" />
            </div>
            <div class="key-box">
              <span
                ><strong>Token</strong><br /><small class="muted"
                  >Não há segundo fator nesta versão.</small
                ></span
              ><span class="pill">Simulado</span>
            </div>
            <button
              class="button-ghost wide"
              type="button"
              (click)="
                notice.set('A senha dos titulares de demonstração não é alterada por esta tela.')
              "
            >
              Alterar senha de acesso
            </button>
          </article>
          <article class="panel">
            <strong>Dispositivos</strong>
            <div class="limit-line">
              <span>Este navegador<br /><small class="muted">Sessão atual</small></span
              ><span class="pill live">Ativo</span>
            </div>
            <p class="muted">Não há outro aparelho conectado de verdade.</p>
          </article>
        </div>
      </section>
      <article class="panel gap-top">
        <div class="field-row">
          <strong>Dados da empresa</strong><span class="pill">Simulado</span>
        </div>
        <p class="muted">
          A vitrine mostra a Vortex Software. Não é o cadastro do titular e não vai para o ledger.
        </p>
        <div class="info-grid">
          <div class="stat-box">
            <small class="muted">RAZÃO SOCIAL</small
            ><strong class="compact">Vortex Software</strong>
          </div>
          <div class="stat-box">
            <small class="muted">NOME FANTASIA</small
            ><strong class="compact">Vortex Software</strong>
          </div>
          <div class="stat-box">
            <small class="muted">REGIME</small><strong class="compact">Ilustrativo</strong>
          </div>
        </div>
        <p class="muted">
          Atividade ilustrativa: desenvolvimento de programas de computador sob encomenda.
        </p>
      </article>
    }
  `,
  styles: `
    .head {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: center;
    }
    .big {
      width: 64px;
      height: 64px;
      font-size: 20px;
    }
    .line {
      margin: 4px 0;
    }
    .status {
      text-align: right;
    }
    .stat-box strong.compact {
      font-size: 16px;
    }
  `,
})
export class Profile {
  protected readonly session = inject(SessionStore);
  protected readonly store = inject(BankStore);
  protected readonly notice = signal('');
  protected readonly maskCpf = maskCpf;
}
