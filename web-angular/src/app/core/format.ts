import { Pipe, PipeTransform } from '@angular/core';
import { Line } from './models';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const monthLong = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
const weekdays = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const monthShort = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
];

export const money = (value: number) => brl.format(value);

export function day(value: string) {
  const [year, month, date] = value.split('-');
  return `${date}/${month}/${year}`;
}

export function dayTitle(iso: string) {
  const [year, month, date] = iso.split('-').map(Number);
  return `${date} de ${monthLong[month - 1]}, ${weekdays[new Date(year, month - 1, date).getDay()]}`;
}

export function whenLabel(line: Line) {
  if (!line.createdAt) return day(line.businessDate);
  return new Date(line.createdAt).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

const kinds: Record<string, string> = {
  Seed: 'Saldo inicial',
  Pix: 'Pix',
  Ted: 'TED',
  TedFee: 'Tarifa TED',
  TedFeeReversal: 'Estorno de tarifa',
  Boleto: 'Pagamento de boleto',
  SavingsTransfer: 'Transferência',
  SavingsYield: 'Rendimento',
  DebitPurchase: 'Compra no débito',
  CreditPurchase: 'Compra no crédito',
  InvoicePayment: 'Pagamento de fatura',
};
export const kindLabel = (kind: string) => kinds[kind] ?? kind;

export function maskCpf(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 11) return value;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

/** Aceita "1234.56", "1234,56" e "1.234,56". */
export function parseAmount(text: string) {
  const clean = text.trim().replace(/[^\d.,-]/g, '');
  return Number(clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean);
}

@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform(value: number) {
    return money(value);
  }
}
@Pipe({ name: 'day' })
export class DayPipe implements PipeTransform {
  transform(value: string) {
    return day(value);
  }
}
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(value: string) {
    return initials(value);
  }
}
