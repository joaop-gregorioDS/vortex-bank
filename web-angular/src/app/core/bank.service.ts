import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Home, Receipt } from './models';

const api = '/api/transactions';

@Injectable({ providedIn: 'root' })
export class BankService {
  private readonly http = inject(HttpClient);

  home() {
    return firstValueFrom(this.http.get<Home>(`${api}/home`));
  }
  pix(key: string, amount: number) {
    return this.money<Receipt>('/pix', { key, amount });
  }
  payBoleto(line: string) {
    return this.money('/boletos/pay', { line });
  }
  buy(cardId: string, merchant: string, amount: number) {
    return this.money('/cards/purchases', { cardId, merchant, amount });
  }
  payInvoice(invoiceId: string) {
    return this.money(`/cards/invoices/${invoiceId}/pay`, {});
  }

  private money<T = unknown>(path: string, body: object) {
    const headers = new HttpHeaders({ 'Idempotency-Key': crypto.randomUUID() });
    return firstValueFrom(this.http.post<T>(api + path, body, { headers }));
  }
}
