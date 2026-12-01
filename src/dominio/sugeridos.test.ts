import { describe, expect, it } from 'vitest';
import { validarCategoriaSugerida } from './sugeridos';

const loja = ['p1', 'p2', 'p3'];

describe('categoria de produtos sugeridos', () => {
  it('aceita nome, descrição e produtos da loja (sem repetir id)', () => {
    const r = validarCategoriaSugerida({ nome: '  Mais   vendidos ', descricao: ' ótimos ', produtoIds: ['p1', 'p1', 'p2'] }, loja, []);
    expect(r).toEqual({ ok: true, dado: { nome: 'Mais vendidos', descricao: 'ótimos', produtoIds: ['p1', 'p2'] } });
  });
  it('exige nome e pelo menos um produto', () => {
    expect(validarCategoriaSugerida({ nome: '  ', produtoIds: ['p1'] }, loja, [])).toMatchObject({ ok: false });
    expect(validarCategoriaSugerida({ nome: 'X', produtoIds: [] }, loja, [])).toMatchObject({ ok: false, erro: 'Escolha pelo menos um produto.' });
  });
  it('não aceita produto de outra loja', () => {
    expect(validarCategoriaSugerida({ nome: 'X', produtoIds: ['p1', 'outra-loja-p9'] }, loja, [])).toMatchObject({ ok: false, erro: 'Há produto que não é desta loja.' });
  });
  it('não repete o nome de outra categoria, sem diferenciar maiúsculas e acentos de caixa', () => {
    expect(validarCategoriaSugerida({ nome: 'LANÇAMENTOS', produtoIds: ['p1'] }, loja, ['Lançamentos'])).toMatchObject({ ok: false, erro: 'Já existe uma categoria com esse nome.' });
  });
  it('limita o tamanho do nome', () => {
    expect(validarCategoriaSugerida({ nome: 'a'.repeat(61), produtoIds: ['p1'] }, loja, [])).toMatchObject({ ok: false });
  });
  it('descrição vazia some', () => {
    const r = validarCategoriaSugerida({ nome: 'X', descricao: '   ', produtoIds: ['p1'] }, loja, []);
    expect(r).toEqual({ ok: true, dado: { nome: 'X', produtoIds: ['p1'] } });
  });
});
