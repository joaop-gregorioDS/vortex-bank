import { Component, inject, signal } from '@angular/core';
import { FormField, email, form, minLength, required, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { errorMessage } from '../core/errors';
import { SessionStore } from '../core/session.store';
import { Shield } from '../shared/shield';

@Component({
  selector: 'app-signup',
  imports: [FormField, Shield],
  template: `
    <main id="conteudo" class="login-screen">
      <section class="login-card">
        <div class="mark-box"><app-shield light /></div>
        <h1>Nova <span>conta</span></h1>
        <p class="sub">Saldo inicial de R$ 2.500,00, só dentro do simulador</p>
        <form novalidate (submit)="onSubmit($event)">
          <label
            >Nome<input [formField]="fields.name" autocomplete="name" />
            @if (fields.name().touched() && fields.name().invalid()) {
              <span class="field-error">{{ fields.name().errors()[0].message }}</span>
            }
          </label>
          <label
            >E-mail<input type="email" [formField]="fields.email" autocomplete="email" />
            @if (fields.email().touched() && fields.email().invalid()) {
              <span class="field-error">{{ fields.email().errors()[0].message }}</span>
            }
          </label>
          <label
            >CPF<input inputmode="numeric" [formField]="fields.cpf" />
            @if (fields.cpf().touched() && fields.cpf().invalid()) {
              <span class="field-error">{{ fields.cpf().errors()[0].message }}</span>
            }
          </label>
          <label
            >Senha<input
              type="password"
              [formField]="fields.password"
              autocomplete="new-password"
            />
            @if (fields.password().touched() && fields.password().invalid()) {
              <span class="field-error">{{ fields.password().errors()[0].message }}</span>
            }
          </label>
          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
          <button class="button button-wide" type="submit" [disabled]="fields().submitting()">
            Criar conta
          </button>
        </form>
      </section>
    </main>
  `,
})
export class Signup {
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  protected readonly error = signal('');
  private readonly model = signal({ name: '', email: '', cpf: '', password: '' });
  protected readonly fields = form(this.model, (path) => {
    required(path.name, { message: 'Informe o nome completo.' });
    required(path.email, { message: 'Informe o e-mail.' });
    email(path.email, { message: 'Informe um e-mail válido.' });
    required(path.cpf, { message: 'Informe o CPF.' });
    required(path.password, { message: 'Informe a senha.' });
    minLength(path.password, 8, { message: 'A senha precisa ter pelo menos 8 caracteres.' });
  });

  protected async onSubmit(event: Event) {
    event.preventDefault();
    await submit(this.fields, async () => {
      this.error.set('');
      const { name, email, cpf, password } = this.model();
      try {
        await this.session.register(name, email, cpf, password);
        await this.router.navigateByUrl('/app');
      } catch (caught) {
        this.error.set(errorMessage(caught, 'Não foi possível cadastrar.'));
      }
    });
  }
}
