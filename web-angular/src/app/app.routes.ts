import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

const pix = () => import('./features/pix').then((m) => m.Pix);

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/landing').then((m) => m.Landing) },
  { path: 'entrar', loadComponent: () => import('./features/login').then((m) => m.Login) },
  { path: 'cadastro', loadComponent: () => import('./features/signup').then((m) => m.Signup) },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        data: { heading: 'Início · Dashboard' },
        loadComponent: () => import('./features/overview').then((m) => m.Overview),
      },
      { path: 'pix', data: { heading: 'Início / Central Pix', view: 'menu' }, loadComponent: pix },
      {
        path: 'pix/enviar',
        data: { heading: 'Início / Central Pix', view: 'send' },
        loadComponent: pix,
      },
      {
        path: 'pix/chaves',
        data: { heading: 'Início / Central Pix', view: 'keys' },
        loadComponent: pix,
      },
      {
        path: 'pix/limites',
        data: { heading: 'Início / Central Pix', view: 'limits' },
        loadComponent: pix,
      },
      {
        path: 'pix/simulado/:topic',
        data: { heading: 'Início / Central Pix', view: 'fake' },
        loadComponent: pix,
      },
      {
        path: 'extrato',
        data: { heading: 'Extrato · Ledger' },
        loadComponent: () => import('./features/statement').then((m) => m.Statement),
      },
      {
        path: 'boletos',
        data: { heading: 'Início / Central de Pagamentos' },
        loadComponent: () => import('./features/payments').then((m) => m.Payments),
      },
      {
        path: 'cartoes',
        data: { heading: 'Gestão de cartões' },
        loadComponent: () => import('./features/cards').then((m) => m.Cards),
      },
      {
        path: 'investimentos',
        data: { heading: 'Início / Vortex Invest' },
        loadComponent: () => import('./features/invest').then((m) => m.Invest),
      },
      {
        path: 'perfil',
        data: { heading: 'Início / Meu perfil e ajustes' },
        loadComponent: () => import('./features/profile').then((m) => m.Profile),
      },
      {
        path: 'mais',
        data: { heading: 'Mais áreas' },
        loadComponent: () => import('./features/more').then((m) => m.More),
      },
      {
        path: 'comprovante/:id',
        data: { heading: 'Vortex Bank · Simulado' },
        loadComponent: () => import('./features/receipt').then((m) => m.ReceiptPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
