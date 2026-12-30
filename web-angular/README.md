# Vortex Bank Web (Angular)

SPA em Angular 22 que usa a mesma API dos demais clientes, sempre por caminhos relativos (`/api/auth`, `/api/transactions`).

```bash
npm install
npm start        # http://localhost:4200, com proxy para as APIs em :5081 e :5082
npm test         # testes unitários (Vitest)
npm run e2e      # fluxos no navegador (Playwright); E2E_URL testa um gateway já no ar
npm run build    # dist/web-angular/browser
```

## Organização

- `src/app/core`: sessão, interceptor, guard, API e formatação.
- `src/app/features`: uma tela por arquivo, carregada sob demanda.
- `src/app/layout`: menu lateral, barra superior e barra inferior.

## Sessão

O access token fica só em memória. O refresh token é um cookie HttpOnly rotativo, e reutilizá-lo revoga a sessão: por isso há uma única renovação por vez, na aba e entre abas (Web Locks).

## Gateway

A CSP do Nginx não permite script inline, então `inlineCritical` fica desligado em `angular.json`. Fontes são servidas pelo próprio app.
