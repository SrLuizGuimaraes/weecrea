import { describe, expect, it } from 'vitest';
import { descreverVariacao, diasDoPeriodo, periodoAnterior, variacaoPercentual } from './comparativo';

describe('período anterior', () => {
  it('conta os dias nas duas pontas', () => {
    expect(diasDoPeriodo('2026-11-01', '2026-11-30')).toBe(30);
    expect(diasDoPeriodo('2026-11-25', '2026-11-25')).toBe(1);
  });
  it('é o período de mesma duração logo antes', () => {
    expect(periodoAnterior('2026-11-01', '2026-11-30')).toEqual({ de: '2026-10-02', ate: '2026-10-31' });
    expect(periodoAnterior('2026-11-25', '2026-11-25')).toEqual({ de: '2026-11-24', ate: '2026-11-24' });
  });
  it('atravessa virada de ano', () => {
    expect(periodoAnterior('2027-01-01', '2027-01-07')).toEqual({ de: '2026-12-25', ate: '2026-12-31' });
  });
});

describe('variação percentual', () => {
  it('calcula para mais e para menos, com uma casa', () => {
    expect(variacaoPercentual(150, 100)).toBe(50);
    expect(variacaoPercentual(75, 100)).toBe(-25);
    expect(variacaoPercentual(1234, 1000)).toBe(23.4);
  });
  it('sem base: novo quando o anterior é zero e o atual não', () => {
    expect(variacaoPercentual(500, 0)).toBeNull();
    expect(variacaoPercentual(0, 0)).toBe(0);
  });
  it('queda total é -100%', () => { expect(variacaoPercentual(0, 80)).toBe(-100); });
});

describe('texto da variação', () => {
  it('seta e cor', () => {
    expect(descreverVariacao(12.5)).toMatchObject({ texto: '▲ +12,5%', positiva: true });
    expect(descreverVariacao(-4)).toMatchObject({ texto: '▼ −4%', positiva: false });
    expect(descreverVariacao(null)).toMatchObject({ texto: 'novo' });
    expect(descreverVariacao(0).texto).toBe('0%');
  });
  it('menor é melhor inverte as cores', () => {
    expect(descreverVariacao(-10, true).positiva).toBe(true);
  });
});
