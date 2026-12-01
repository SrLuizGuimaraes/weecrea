'use client';
// Conteúdos do creator: envia vídeos das campanhas aceitas e acompanha a análise da loja. Dono: M8.
import Link from 'next/link';
import { ExternalLink, Send, Upload } from 'lucide-react';
import { Botao, CabecalhoPagina, Campo, EtiquetaStatus, Modal, Tabela, Td, Vazio } from '@/componentes';
import { formatarData } from '@/lib/datas';
import { useDados } from '@/lib/dados-reais-cliente';
import { formatarNumero } from '@/lib/demo/util';
import { FormEnviarVideo } from '@/modulos/m8-biblioteca/form-enviar-video';
import { atualizarMetricasServidor, informarPublicacaoServidor } from '@/modulos/m8-biblioteca/servidor';
import { conteudosDoCreator } from '@/modulos/m8-biblioteca/dados';

export function TelaConteudos({ creatorId }: { creatorId: string }) {
  const { D, executar } = useDados();
  const d = conteudosDoCreator(D, creatorId);
  const convites = D.participacoes.filter((p) => p.creatorId === creatorId && p.status === 'convidado'
    && D.campanhas.some((k) => k.id === p.campanhaId && k.status === 'ativa')).length;
  return (
    <>
      <CabecalhoPagina titulo="Conteúdos" descricao="Envie os vídeos das campanhas que você aceitou e acompanhe a análise da loja."
        acoes={
          <Modal titulo="Enviar vídeo" gatilho={<Botao disabled={!d.campanhasAceitas.length}><Upload size={16} />Enviar vídeo</Botao>}>
            {(fechar) => <FormEnviarVideo campanhas={d.campanhasAceitas} aoEnviar={fechar} />}
          </Modal>
        } />
      {!d.campanhasAceitas.length && (
        <p className="mb-4 rounded-cartao border border-borda bg-superficie-2 px-4 py-3 text-sm">
          {convites
            ? <>Você tem <b>{convites} convite{convites > 1 ? 's' : ''}</b> esperando. Aceite em <Link href="/creator/campanhas?aba=disponiveis" className="font-semibold underline">Campanhas</Link> para poder enviar vídeos.</>
            : <>Aceite uma campanha ativa em <Link href="/creator/campanhas" className="font-semibold underline">Campanhas</Link> para enviar vídeos.</>}
        </p>
      )}
      {!d.videos.length ? <Vazio titulo="Nenhum vídeo enviado ainda">Aceite uma campanha e envie o primeiro vídeo.</Vazio> : (
        <Tabela colunas={['Campanha', 'Loja', 'Rede', 'Status', 'Views', 'Curtidas', 'Enviado em', '']} alinharDireita={[4, 5]}>
          {d.videos.map(({ video: v, campanha, loja }) => (
            <tr key={v.id}>
              <Td className="font-medium">{campanha?.nome ?? '—'}</Td><Td>{loja.nome}</Td>
              <Td>{v.rede === 'tiktok' ? 'TikTok' : v.rede === 'instagram' ? 'Instagram' : <span className="text-suave">Ainda não postado</span>} {v.rede && v.formato && <span className="text-suave">· {v.formato}</span>}</Td>
              <Td><EtiquetaStatus status={v.status} />{v.motivoReprovacao && <div className="mt-1 max-w-48 text-xs text-perigo">{v.motivoReprovacao}</div>}</Td>
              <Td direita>{v.views ? formatarNumero(v.views) : '—'}</Td><Td direita>{v.curtidas ? formatarNumero(v.curtidas) : '—'}</Td>
              <Td>{formatarData(v.enviadoEm)}</Td>
              <Td>
                <div className="flex flex-wrap items-center gap-1">
                {v.status === 'aprovado' && (
                  <Modal titulo={v.link ? 'Alterar o link da publicação' : 'Já postei'} gatilho={<Botao tamanho="p" variante={v.link ? 'fantasma' : 'primario'}><Send size={14} />{v.link ? 'Alterar link' : 'Já postei'}</Botao>}>
                    {(fechar) => (
                      <form className="space-y-3" onSubmit={async (e) => {
                        e.preventDefault();
                        const link = String(new FormData(e.currentTarget).get('link') ?? '');
                        if (await executar(() => informarPublicacaoServidor(v.id, link), 'Publicação registrada. A loja já vê o link.')) fechar();
                      }}>
                        <p className="text-sm text-suave">A loja aprovou o seu vídeo. Depois de postar, cole aqui o link da publicação (Instagram ou TikTok).</p>
                        <Campo rotulo="Link da publicação" name="link" type="url" required defaultValue={v.link} placeholder="https://www.instagram.com/reel/..." />
                        <div className="flex justify-end"><Botao type="submit">Salvar link</Botao></div>
                      </form>
                    )}
                  </Modal>
                )}
                {v.link && <a href={v.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs underline" aria-label="Abrir a publicação"><ExternalLink size={12} />Ver post</a>}
                <Modal titulo="Atualizar métricas" gatilho={<Botao tamanho="p" variante="secundario">Métricas</Botao>}>
                  {(fechar) => (
                    <form className="space-y-3" onSubmit={async (e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      const n = (k: string) => (f.get(k) === '' ? undefined : Number(f.get(k)));
                      if (await executar(() => atualizarMetricasServidor(v.id, { views: n('views'), curtidas: n('curtidas'), comentarios: n('comentarios') }), 'Métricas atualizadas')) fechar();
                    }}>
                      <Campo rotulo="Views" name="views" type="number" min="0" defaultValue={v.views} />
                      <Campo rotulo="Curtidas" name="curtidas" type="number" min="0" defaultValue={v.curtidas} />
                      <Campo rotulo="Comentários" name="comentarios" type="number" min="0" defaultValue={v.comentarios} />
                      <div className="flex justify-end"><Botao type="submit">Salvar</Botao></div>
                    </form>
                  )}
                </Modal>
                </div>
              </Td>
            </tr>
          ))}
        </Tabela>
      )}
    </>
  );
}
