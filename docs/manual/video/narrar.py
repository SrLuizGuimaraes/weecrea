# Gera a narração (voz Kokoro, grátis e local) de cada fala do roteiro.json -> audio/<chave>.wav e duracoes.json.
import json, re, sys, os
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro

aqui = Path(__file__).parent
modelos = Path(os.environ.get("KOKORO_DIR", r"C:/Users/luizo/Claude/Series/Serie 1/pilot-zombie/models/kokoro"))
voz = os.environ.get("VOZ", "pm_santa")
k = Kokoro(str(modelos / "kokoro-v1.0.onnx"), str(modelos / "voices-v1.0.bin"))

# Como falar o que o português não lê bem (só na voz: o texto na tela não muda).
FALA = [
    (r"\bWEECREA\b", "Uíkria"), (r"\bWeethub\b", "Uíthab"), (r"\bNuvemshop\b", "Nuvem Xópi"), (r"\bQR code\b", "quiú-érre códi"),
    (r"\bCPF\b", "cê pê efe"), (r"\bWhatsApp\b", "uátsap"), (r"\bInstagram\b", "instagrã"), (r"\bTikTok\b", "tiquitóque"),
    (r"\bGitHub\b", "guíthab"), (r"\bPull Request\b", "pul riquést"), (r"\bActions\b", "équichions"), (r"\bDeploy\b", "deploi"),
    (r"\bVERCEL_TOKEN\b", "vérsel tôquen"), (r"\bVercel\b", "vérsel"), (r"\bwebhook\b", "uébruk"), (r"\bHMAC\b", "agá eme á cê"),
    (r"\bMarketplace\b", "márketplêis"), (r"\bslug\b", "eslâg"), (r"\be-mail\b", "i-mêil"), (r"\bstories\b", "stóris"),
    (r"\btoken\b", "tôquen"), (r"\bmain\b", "mêin"), (r"\bPix\b", "Pics"), (r"\bticket\b", "tíquete"),
]
def falar(t):
    for a, b in FALA: t = re.sub(a, b, t, flags=re.I if a.islower() or a.startswith(r"\be-") else 0)
    return t

roteiro = json.load(open(aqui / "roteiro.json", encoding="utf-8"))
(aqui / "audio").mkdir(exist_ok=True)
durs = {}
for i, r in enumerate(roteiro):
    a, sr = k.create(falar(r["texto"]), voice=voz, speed=1.0, lang="pt-br")
    sf.write(aqui / "audio" / f'{r["k"]}.wav', a, sr)
    durs[r["k"]] = round(len(a) / sr, 3)
    if i % 20 == 0: print(i, "/", len(roteiro), flush=True)
json.dump(durs, open(aqui / "duracoes.json", "w"), indent=1)
print("total narração:", round(sum(durs.values()) / 60, 1), "min")
