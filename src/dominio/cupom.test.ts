import { describe, expect, it } from 'vitest';
import { gerarCodigoCupom } from './cupom';

describe('R-19 gerarCodigoCupom', () => {
  it('primeiro nome em maiúsculas mais o desconto', () => {
    expect(gerarCodigoCupom('Marina Couto', 10, [])).toBe('MARINA10');
  });
  it('tira acentos e o que não é letra', () => {
    expect(gerarCodigoCupom('Júlia Andrade', 15, [])).toBe('JULIA15');
    expect(gerarCodigoCupom("D'Ávila Souza", 10, [])).toBe('DAVILA10');
    expect(gerarCodigoCupom('  ana-clara  reis', 5, [])).toBe('ANACLARA5');
    expect(gerarCodigoCupom('Çécília', 10, [])).toBe('CECILIA10');
  });
  it('corta o nome em 12 letras', () => {
    expect(gerarCodigoCupom('Maximilianoooo Silva', 10, [])).toBe('MAXIMILIANOO10');
  });
  it('se o código existe, acrescenta 2, 3… antes do desconto', () => {
    expect(gerarCodigoCupom('Marina Alves', 10, ['MARINA10'])).toBe('MARINA210');
    expect(gerarCodigoCupom('Marina Alves', 10, ['MARINA10', 'MARINA210'])).toBe('MARINA310');
  });
  it('compara os existentes sem diferenciar maiúsculas', () => {
    expect(gerarCodigoCupom('Marina', 10, ['marina10'])).toBe('MARINA210');
  });
  it('nome sem letras vira CREATOR', () => {
    expect(gerarCodigoCupom('123', 10, [])).toBe('CREATOR10');
  });
});

import { enderecoDaLoja, linkDoCupom } from './cupom';
describe('link do cupom (Nuvemshop)', () => {
  it('monta /discount/CODIGO sem barra duplicada', () => {
    expect(linkDoCupom('https://tothstore.com.br', 'OO3TQH')).toBe('https://tothstore.com.br/discount/OO3TQH');
    expect(linkDoCupom('https://tothstore.com.br/', 'MARINA10')).toBe('https://tothstore.com.br/discount/MARINA10');
  });
  it('sem endereço da loja ou sem código, não há link', () => {
    expect(linkDoCupom(undefined, 'MARINA10')).toBeUndefined();
    expect(linkDoCupom(null, 'MARINA10')).toBeUndefined();
    expect(linkDoCupom('https://x.com', '')).toBeUndefined();
  });
  it('protege o código na URL', () => {
    expect(linkDoCupom('https://x.com', 'A B/C')).toBe('https://x.com/discount/A%20B%2FC');
  });
  it('lê o endereço do /store da Nuvemshop', () => {
    expect(enderecoDaLoja({ url_with_protocol: 'https://loja.com.br/' })).toBe('https://loja.com.br');
    expect(enderecoDaLoja({ domains: ['loja.com.br'], original_domain: 'loja.mitiendanube.com' })).toBe('https://loja.com.br');
    expect(enderecoDaLoja({ original_domain: 'loja.lojavirtualnuvem.com.br' })).toBe('https://loja.lojavirtualnuvem.com.br');
    expect(enderecoDaLoja({})).toBeUndefined();
  });
});
