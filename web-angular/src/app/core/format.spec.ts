import { maskCpf, parseAmount } from './format';

describe('format', () => {
  it('lê valores com ponto ou vírgula', () => {
    expect(parseAmount('1.50')).toBe(1.5);
    expect(parseAmount('1,50')).toBe(1.5);
    expect(parseAmount('1.234,56')).toBe(1234.56);
    expect(parseAmount('R$ 10,00')).toBe(10);
  });

  it('mascara só CPF completo', () => {
    expect(maskCpf('39053344705')).toBe('390.533.447-05');
    expect(maskCpf('123')).toBe('123');
  });
});
