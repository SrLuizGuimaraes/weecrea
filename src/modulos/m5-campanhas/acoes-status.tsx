'use client';
// Ações de status da campanha (M5): publicar rascunho, reativar cancelada, voltar para rascunho e excluir.
// As regras ficam em src/dominio/campanha.ts; o servidor confere de novo antes de gravar.
import { useRouter } from 'next/navigation';
import { FilePen, Play, RotateCcw, Trash2 } from 'lucide-react';
import { Botao, Modal } from '@/componentes';
import type { Campanha } from '@/contratos/tipos';
import { useDados } from '@/lib/dados-reais-cliente';
import { excluirCampanhaServidor, publicarOuReativarCampanhaServidor, voltarParaRascunhoServidor } from './servidor';

const STATUS: Record<string, string> = { ativa: 'ativa', agendada: 'agendada' };

export function AcoesDeStatusCampanha({ campanha: k }: { campanha: Campanha }) {
  const { executar } = useDados();
  const router = useRouter();
  const publicavel = k.status === 'rascunho' || k.status === 'cancelada';
  return (
    <>
      {publicavel && (
        <Botao onClick={() => executar(() => publicarOuReativarCampanhaServidor(k.id),
          (r) => `${k.status === 'rascunho' ? 'Campanha publicada' : 'Campanha reativada'}: está ${STATUS[r.status] ?? r.status}.`)}>
          {k.status === 'rascunho' ? <><Play size={16} />Publicar</> : <><RotateCcw size={16} />Reativar</>}
        </Botao>
      )}
      {k.status !== 'rascunho' && k.status !== 'encerrada' && (
        <Modal titulo="Voltar para rascunho" gatilho={<Botao variante="secundario"><FilePen size={16} />Voltar para rascunho</Botao>}>
          {(fechar) => (
            <div className="space-y-4 text-sm">
              <p>A campanha some para os creators até você publicar de novo. Os convites pendentes continuam guardados.</p>
              <p className="text-suave">Só é possível enquanto nenhum creator aceitou e nenhuma venda entrou na campanha.</p>
              <div className="flex justify-end gap-2">
                <Botao variante="fantasma" onClick={fechar}>Voltar</Botao>
                <Botao onClick={async () => { if (await executar(() => voltarParaRascunhoServidor(k.id), 'A campanha voltou para rascunho.')) fechar(); }}>Voltar para rascunho</Botao>
              </div>
            </div>
          )}
        </Modal>
      )}
      <Modal titulo="Excluir campanha" gatilho={<Botao variante="fantasma" aria-label="Excluir campanha"><Trash2 size={16} />Excluir</Botao>}>
        {(fechar) => (
          <div className="space-y-4 text-sm">
            <p>A campanha <b>{k.nome}</b> será apagada de vez, junto com os convites pendentes. Isso não pode ser desfeito.</p>
            <p className="text-suave">Só dá para excluir campanha sem creators que aceitaram, sem vendas e sem vídeos. Se já tiver histórico, use Cancelar.</p>
            <div className="flex justify-end gap-2">
              <Botao variante="fantasma" onClick={fechar}>Voltar</Botao>
              <Botao variante="perigo" onClick={async () => {
                if (await executar(() => excluirCampanhaServidor(k.id), 'Campanha excluída.')) { fechar(); router.push('/loja/campanhas'); }
              }}>Excluir de vez</Botao>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
