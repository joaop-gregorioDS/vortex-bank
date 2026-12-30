import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-more',
  imports: [RouterLink],
  template: `
    <section class="quick">
      <a routerLink="/app/boletos"><span class="qi">▤</span>Boletos</a>
      <a routerLink="/app/cartoes"><span class="qi">▭</span>Cartões</a>
      <a routerLink="/app/investimentos"><span class="qi">%</span>Investimentos</a>
    </section>
  `,
})
export class More {}
