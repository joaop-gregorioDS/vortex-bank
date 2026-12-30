import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Shield } from '../shared/shield';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, Shield],
  template: `
    <header class="site-bar">
      <a class="site-brand" routerLink="/"
        ><app-shield light /><span>VORTEX<small>SOFTWARE</small></span></a
      >
      <nav class="site-nav">
        <a href="https://www.vortexsoftware.tech/">Home</a>
        <a href="https://www.vortexsoftware.tech/#servicos">Serviços</a>
        <a routerLink="/entrar">Vortex Bank</a>
      </nav>
      <a class="site-cta" routerLink="/entrar">Entrar no laboratório →</a>
    </header>
    <main id="conteudo" class="hero-vortex">
      <div class="hero-grid">
        <div>
          <p class="kicker">• ENGENHARIA DE SOFTWARE, PONTA A PONTA</p>
          <h1>Da ideia<br />à produção.</h1>
          <p>
            O Vortex Bank é o laboratório de varejo da Vortex Software. Conta, Pix, boleto, cartão e
            uma vitrine de investimentos. O dinheiro do ledger é fictício.
          </p>
          <div class="hero-actions">
            <a class="site-cta" routerLink="/entrar">Abrir a demonstração →</a>
            <a href="/swagger">Esquemas para o avaliador</a>
          </div>
        </div>
        <aside class="arch" aria-label="O que o simulador cobre">
          <article>
            <span>EXPERIÊNCIA<br /><strong>Web &amp; celular</strong></span
            ><b>01</b>
          </article>
          <article>
            <span>ENGENHARIA<br /><strong>Ledger de partidas</strong></span
            ><b>02</b>
          </article>
          <article>
            <span>INTEGRAÇÃO<br /><strong>Auth e transações</strong></span
            ><b>03</b>
          </article>
        </aside>
      </div>
    </main>
  `,
})
export class Landing {}
