import { Line } from '../core/models';
import { statementView } from './statement-view';

const line = (
  journalId: string,
  businessDate: string,
  direction: string,
  amount: number,
  description = journalId,
): Line => ({
  journalId,
  businessDate,
  direction,
  amount,
  description,
  kind: 'Pix',
  createdAt: `${businessDate}T10:00:0${journalId}Z`,
});

const lines = [
  line('1', '2026-09-01', 'credito', 100),
  line('2', '2026-09-10', 'debito', 30),
  line('3', '2026-10-02', 'debito', 20, 'Mercado'),
];

describe('statementView', () => {
  it('reconstrói o saldo de cada dia a partir do atual', () => {
    const view = statementView(lines, 50, '2026-09', '');
    expect(view.groups.map((group) => [group.date, group.balance])).toEqual([
      ['2026-09-10', 70],
      ['2026-09-01', 100],
    ]);
    expect([view.credits, view.debits]).toEqual([100, 30]);
  });

  it('filtra por texto sem alterar o saldo', () => {
    const view = statementView(lines, 50, '2026-10', 'merca');
    expect(view.groups).toHaveLength(1);
    expect(view.groups[0].balance).toBe(50);
    expect(view.debits).toBe(20);
  });
});
