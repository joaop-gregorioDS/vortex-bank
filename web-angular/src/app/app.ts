import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { jumpTo } from './shared/anchor';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <a class="skip-link" href="#conteudo" (click)="jumpTo($event, 'conteudo')"
      >Pular para o conteúdo</a
    >
    <router-outlet />
  `,
})
export class App {
  protected readonly jumpTo = jumpTo;
}
