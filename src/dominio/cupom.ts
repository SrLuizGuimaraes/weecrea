// R-19: código do cupom. Dono: M3.

const LIMITE_NOME = 12;

/** Primeiro nome sem acento, só letras A-Z, até 12, em maiúsculas. */
export function baseDoCodigo(nomeCreator: string): string {
  const primeiro = nomeCreator.trim().split(/\s+/)[0] ?? '';
  const letras = primeiro.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
  return letras.slice(0, LIMITE_NOME) || 'CREATOR';
}

/**
 * R-19. Primeiro nome sem acento, só letras, até 12, em maiúsculas, mais o desconto (MARINA10);
 * se já existir, acrescenta 2, 3… (MARINA210). Compara os existentes sem diferenciar maiúsculas.
 */
export function gerarCodigoCupom(nomeCreator: string, descontoPct: number, codigosExistentes: string[]): string {
  const base = baseDoCodigo(nomeCreator);
  const existentes = new Set(codigosExistentes.map((c) => c.trim().toUpperCase()));
  let codigo = `${base}${descontoPct}`;
  for (let n = 2; existentes.has(codigo); n++) codigo = `${base}${n}${descontoPct}`;
  return codigo;
}

const semBarraFinal = (t: string) => { let r = t.trim(); while (r.endsWith('/')) r = r.slice(0, -1); return r; };

/** Endereço da loja na Nuvemshop (https, sem barra no fim), a partir do que a API /store devolve. */
export function enderecoDaLoja(store: { url_with_protocol?: string | null; original_domain?: string | null; domains?: string[] | null }): string | undefined {
  const limpo = semBarraFinal(String(store.url_with_protocol || store.domains?.[0] || store.original_domain || ''));
  if (!limpo) return undefined;
  return limpo.toLowerCase().startsWith('http://') || limpo.toLowerCase().startsWith('https://') ? limpo : `https://${limpo}`;
}

/** Link que aplica o cupom sozinho para quem clicar (formato da Nuvemshop: /discount/CODIGO). */
export function linkDoCupom(enderecoLoja: string | null | undefined, codigo: string): string | undefined {
  if (!enderecoLoja || !codigo) return undefined;
  return `${semBarraFinal(enderecoLoja)}/discount/${encodeURIComponent(codigo.trim())}`;
}
