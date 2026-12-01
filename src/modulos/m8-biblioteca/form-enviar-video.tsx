'use client';
// Formulário de envio de vídeo do creator: a campanha e o ARQUIVO (o vídeo ainda não foi postado; a loja aprova antes).
// Usado em Conteúdos e dentro de cada campanha (Campanhas). Dono: M8.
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
  return (
    <form className="space-y-3" onSubmit={async (e) => {
      e.preventDefault();
      if (!campanhaId) return;
      const arquivo = new FormData(e.currentTarget).get('arquivo') as File | null;
      if (!arquivo?.size) return toast('Escolha o arquivo do vídeo.', 'perigo');
      let enviado: Awaited<ReturnType<typeof enviarArquivo>> | undefined;
      let mini: Awaited<ReturnType<typeof enviarArquivo>> | null = null;
      let info: Awaited<ReturnType<typeof lerVideo>> | null = null;
      try {
        setProgresso('Lendo o vídeo…');
        info = await lerVideo(arquivo).catch(() => null);
        setProgresso('Enviando… 0%');
        enviado = await enviarArquivo(arquivo, 'videos', (p) => setProgresso(`Enviando… ${p}%`));
        mini = info ? await enviarArquivo(info.miniatura, 'miniaturas', undefined, 'miniatura.jpg').catch(() => null) : null;
      } catch (erro) {
        setProgresso(null);
        return toast(erro instanceof Error ? erro.message : 'Não foi possível enviar o arquivo.', 'perigo');
      }
      setProgresso('Salvando…');
      const arquivoUrl = enviado!.url, miniaturaUrl = mini?.url, duracaoSeg = info?.duracaoSeg;
      const ok = await executar(() => enviarVideoCreatorServidor({
        campanhaId, arquivoUrl, tamanhoBytes: arquivo.size,
        ...(miniaturaUrl ? { miniaturaUrl } : {}), ...(duracaoSeg !== undefined ? { duracaoSeg } : {}),
      }), 'Vídeo enviado. A loja vai analisar antes de você postar.');
      setProgresso(null);
      if (ok) aoEnviar();
    }}>
      {campanhas.length > 1 && (
        <Selecao rotulo="Campanha" name="campanhaId" value={campanhaId} onChange={(e) => setCampanhaId(e.target.value)}
          opcoes={campanhas.map((k) => ({ valor: k.id, rotulo: k.nome }))} />
      )}
      {campanhas.length === 1 && <p className="text-sm">Campanha: <b>{campanhas[0]?.nome}</b></p>}
      <Campo rotulo="Arquivo do vídeo" name="arquivo" type="file" accept="video/*" required
        ajuda="Envie o vídeo antes de postar. A loja analisa e avisa se está aprovado. A miniatura é tirada aqui no navegador." />
      <div className="flex justify-end"><Botao type="submit" disabled={!!progresso || !campanhaId}>{progresso ?? 'Enviar para análise'}</Botao></div>
    </form>
  );
}
