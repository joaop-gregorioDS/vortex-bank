export interface User {
  userId: string;
  name: string;
  email: string;
  cpf: string;
}
export interface Session extends User {
  accessToken: string;
}
export interface Account {
  id: string;
  kind: string;
  agency: string;
  number: string;
  balance: number;
}
export interface Card {
  id: string;
  kind: string;
  pan: string;
  holder: string;
  expiry: string;
  cvv: string;
  limit: number | null;
  used: number | null;
  openInvoiceId: string | null;
  openInvoiceAmount: number | null;
  openInvoiceDue: string | null;
}
export interface PixKey {
  id: string;
  kind: string;
  value: string;
}
export interface Boleto {
  id: string;
  line: string;
  beneficiary: string;
  amount: number;
  dueDate: string;
  status: string;
  external: boolean;
  mine: boolean;
}
export interface Line {
  journalId: string;
  businessDate: string;
  createdAt?: string;
  kind: string;
  direction: string;
  amount: number;
  description: string;
}
export interface Receipt {
  journalId: string;
  businessDate: string;
  kind: string;
  amount: number;
  description: string;
  authentication: string;
}
export interface Home {
  businessDate: string;
  accounts: Account[];
  cards: Card[];
  pixKeys: PixKey[];
  boletos: Boleto[];
  recent: Line[];
}
