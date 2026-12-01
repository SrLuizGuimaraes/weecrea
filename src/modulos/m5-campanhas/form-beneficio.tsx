'use client';
// Formulário de novo benefício. Usado na aba Benefícios (dentro de uma janela) e na tela de campanha (sem sair dela). Dono: M5.
import { useState } from 'react';
import { Botao, Campo, Selecao } from '@/componentes';
import type { Beneficio } from '@/contratos/tipos';
import { useDados } from '@/lib/dados-reais-cliente';
import { criarBeneficioServidor } from './servidor';

export function FormBeneficio({ aoCriar }: { aoCriar: () => void }) {
  const { executar } = useDados();
  const [tipo, setTipo] = useState<Beneficio['tipo']>('meta');
  const [recompensa, setRecompensa] = useState<Beneficio['recompensa']>('multiplicador');
  return (
    <form className="space-y-3" onSubmit={async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const ok = await executar(() => criarBeneficioServidor({
        nome: String(f.get('nome')), tipo, recompensa,
        ...(recompensa === 'multiplicador' ? { multiplicadorX100: Math.round(Number(f.get('multiplicador')) * 100) } : {}),
        ...(recompensa === 'bonus_bps' ? { bonusBps: Math.round(Number(f.get('bonus')) * 100) } : {}),
        ...(recompensa === 'premio' ? { premioDescricao: String(f.get('premio')) } : {}),
        ...(tipo === 'ranking' ? { topN: Number(f.get('topN')) } : {}),
        ...(tipo === 'periodo' ? { periodoInicio: String(f.get('inicio')), periodoFim: String(f.get('fim')) } : {}),
      }), 'Benefício criado');
      if (ok) aoCriar();
    }}>
      <Campo rotulo="Nome" name="nome" required placeholder="Comissão em dobro" />
      <Selecao rotulo="Quando vale" value={tipo} onChange={(e) => setTipo(e.target.value as Beneficio['tipo'])}
        opcoes={[{ valor: 'meta', rotulo: 'Ao bater a meta' }, { valor: 'ranking', rotulo: 'Para os principais do ranking' }, { valor: 'periodo', rotulo: 'Num período' }]} />
      {tipo === 'ranking' && <Campo rotulo="Quantos do topo" name="topN" type="number" min="1" defaultValue={3} />}
      {tipo === 'periodo' && <div className="grid grid-cols-2 gap-3"><Campo rotulo="De" name="inicio" type="date" required /><Campo rotulo="Até" name="fim" type="date" required /></div>}
      <Selecao rotulo="Recompensa" value={recompensa} onChange={(e) => setRecompensa(e.target.value as Beneficio['recompensa'])}
        opcoes={[{ valor: 'multiplicador', rotulo: 'Multiplicar a comissão' }, { valor: 'bonus_bps', rotulo: 'Somar pontos à comissão' }, { valor: 'premio', rotulo: 'Prêmio' }]} />
      {recompensa === 'multiplicador' && <Campo rotulo="Multiplicar por" name="multiplicador" type="number" step="0.1" min="1" defaultValue={2} />}
      {recompensa === 'bonus_bps' && <Campo rotulo="Somar (%)" name="bonus" type="number" step="0.5" min="0" defaultValue={2} />}
      {recompensa === 'premio' && <Campo rotulo="Prêmio" name="premio" required placeholder="Vale-compras de R$ 500" />}
      <div className="flex justify-end"><Botao type="submit">Criar benefício</Botao></div>
    </form>
  );
}
