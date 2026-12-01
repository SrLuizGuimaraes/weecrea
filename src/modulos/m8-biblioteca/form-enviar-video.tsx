'use client';
// Formulário de envio de vídeo do creator. Usado em Conteúdos e dentro de cada campanha (Campanhas). Dono: M8.
import { useState } from 'react';
import { Botao, Campo, Selecao } from '@/componentes';
import { useToast } from '@/componentes/toast';
import type { Campanha } from '@/contratos/tipos';
import { useDados } from '@/lib/dados-reais-cliente';
import { lerVideo } from '@/lib/miniatura';
import { enviarArquivo } from '@/lib/upload-cliente';
import { enviarVideoCreatorServidor } from './servidor';

export function FormEnviarVideo({ campanhas, campanhaInicial, aoEnviar }: { campanhas: Campanha[]; campanhaInicial?: string; aoEnviar: () => void }) {
  const { executar } = useDados();
  const toast = useToast();
  const [campanhaId, setCampanhaId] = useState(campanhaInicial && campanhas.some((k) => k.id === campanhaInicial) ? campanhaInicial : (campanhas[0]?.id ?? ''));
  const [progresso, setProgresso] = useState<string | null>(null);
  const escolhida = campanhas.find((k) => k.id === campanhaId);
  const pedeLink = escolhida?.entrega !== 'entregar_arquivo';
  const pedeArquivo = escolhida?.entrega !== 'publicar';
  return (
    <form className="space-y-3" onSubmit={async (e) => {
      e.preventDefault();
      if (!escolhida) return;
      const f = new FormData(e.currentTarget);
      const arquivo = f.get('arquivo') as File | null;
      const link = String(f.get('link') ?? '').trim();
      if (pedeLink && !link) return toast('Esta campanha pede o link da publicação.', 'perigo');
      if (pedeArquivo && !arquivo?.size) return toast('Esta campanha pede o arquivo do vídeo.', 'perigo');
      let extra: { arquivoUrl?: string; miniaturaUrl?: string; tamanhoBytes?: number; duracaoSeg?: number } = {};
      try {
        if (arquivo?.size) {
          setProgresso('Lendo o vídeo…');
          const info = await lerVideo(arquivo).catch(() => null);
          setProgresso('Enviando… 0%');
          const enviado = await enviarArquivo(arquivo, 'videos', (p) => setProgresso(`Enviando… ${p}%`));
          const mini = info ? await enviarArquivo(info.miniatura, 'miniaturas', undefined, 'miniatura.jpg').catch(() => null) : null;
          extra = { arquivoUrl: enviado.url, tamanhoBytes: arquivo.size, ...(mini ? { miniaturaUrl: mini.url } : {}), ...(info ? { duracaoSeg: info.duracaoSeg } : {}) };
        }
      } catch (erro) {
        setProgresso(null);
        return toast(erro instanceof Error ? erro.message : 'Não foi possível enviar o arquivo.', 'perigo');
      }
      setProgresso('Salvando…');
      const rede = f.get('rede') as 'instagram' | 'tiktok';
      const ok = await executar(() => enviarVideoCreatorServidor({
        campanhaId: escolhida.id, rede, formato: String(f.get('formato') ?? 'reels') as 'reels', ...(link ? { link } : {}), ...extra,
      }), 'Vídeo enviado. Ele entra em análise na loja.');
      setProgresso(null);
      if (ok) aoEnviar();
    }}>
      <Selecao rotulo="Campanha" name="campanhaId" value={campanhaId} onChange={(e) => setCampanhaId(e.target.value)}
        opcoes={campanhas.map((k) => ({ valor: k.id, rotulo: k.nome }))} />
      <div className="grid grid-cols-2 gap-3">
        <Selecao rotulo="Rede" name="rede" opcoes={[{ valor: 'instagram', rotulo: 'Instagram' }, { valor: 'tiktok', rotulo: 'TikTok' }]} />
        <Selecao rotulo="Formato" name="formato" opcoes={[{ valor: 'reels', rotulo: 'Reels' }, { valor: 'story', rotulo: 'Story' }, { valor: 'feed', rotulo: 'Feed' }]} />
      </div>
      {pedeLink && <Campo rotulo="Link da publicação" name="link" type="url" required={!pedeArquivo} placeholder="https://instagram.com/reel/..." />}
      {pedeArquivo && <Campo rotulo="Arquivo do vídeo" name="arquivo" type="file" accept="video/*" required={!pedeLink} ajuda="A miniatura é tirada aqui no navegador." />}
      <div className="flex justify-end"><Botao type="submit" disabled={!!progresso || !escolhida}>{progresso ?? 'Enviar'}</Botao></div>
    </form>
  );
}
