import { kindLabel } from '../core/format';
import { Line } from '../core/models';

export interface DayGroup {
  date: string;
  balance: number;
  lines: Line[];
}

/**
 * Agrupa por dia e calcula o saldo ao fim de cada um, voltando a partir do saldo atual.
 * O saldo considera todos os lançamentos; o mês e o filtro só escondem linhas.
 */
export function statementView(lines: Line[], balance: number, month: string, query: string) {
  const ordered = [...lines].sort((a, b) =>
    (a.createdAt ?? a.businessDate) < (b.createdAt ?? b.businessDate) ? 1 : -1,
  );
  const needle = query.toLowerCase();
  const visible = (line: Line) =>
    line.businessDate.startsWith(month) &&
    `${line.description} ${kindLabel(line.kind)}`.toLowerCase().includes(needle);

  const all: DayGroup[] = [];
  let running = balance;
  for (const line of ordered) {
    let current = all.at(-1);
    if (!current || current.date !== line.businessDate) {
      current = { date: line.businessDate, balance: running, lines: [] };
      all.push(current);
    }
    current.lines.unshift(line);
    running += line.direction === 'credito' ? -line.amount : line.amount;
  }

  const groups = all
    .map((group) => ({ ...group, lines: group.lines.filter(visible) }))
    .filter((group) => group.lines.length > 0);
  const total = (direction: string) =>
    ordered
      .filter((line) => visible(line) && line.direction === direction)
      .reduce((sum, line) => sum + line.amount, 0);

  return { groups, credits: total('credito'), debits: total('debito') };
}
