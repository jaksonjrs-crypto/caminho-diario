"""Grava o áudio de um livro com o Kokoro (voz neural livre, Apache 2.0).

uso: python gerar_audio.py pasta_do_modelo pasta_public JHN "João" guia|texto [segundos_max]
Arquivos já gravados são pulados, então pode rodar várias vezes.
"""
import json, os, re, subprocess, sys, time

import numpy as np
from kokoro_onnx import Kokoro

modelo, public, livro, nome, tipo = sys.argv[1:6]
limite = float(sys.argv[6]) if len(sys.argv) > 6 else 1e9
VOZES = {"feminina": "pf_dora"}
inicio = time.time()
texto = json.load(open(f"{public}/dados/biblia/{livro}.json"))
guia = json.load(open(f"{public}/dados/guias/{livro}.json"))["capitulos"]
kokoro = Kokoro(f"{modelo}/kokoro-v1.0.onnx", f"{modelo}/voices-v1.0.bin")


def falar(frase, voz):
    limpa = re.sub(r"\s+", " ", re.sub(r"[\[\]]", "", frase)).strip()
    return kokoro.create(limpa, voice=voz, lang="pt-br", speed=1.0)


for cap in range(1, len(texto) + 1):
    for pasta, voz in VOZES.items():
        base = f"{public}/audio/{livro}/{pasta}/{cap}-{tipo}"
        if os.path.exists(base + ".json"):
            continue
        if time.time() - inicio > limite:
            print("pausa: tempo esgotado em", tipo, cap, pasta)
            sys.exit(0)
        if tipo == "guia":
            g = guia[cap - 1]
            trechos = [(0, f"{nome}, capítulo {cap}. Contexto histórico. {g['contexto']}"), (0, f"Explicação. {g['explicacao']}")]
        else:
            trechos = [(0, f"{nome}, capítulo {cap}.")] + [(n, v) for n, v in enumerate(texto[cap - 1], 1)]
        blocos, marcas, total, taxa = [], [], 0, 24000
        for versiculo, frase in trechos:
            amostras, taxa = falar(frase, voz)
            if versiculo:
                marcas.append([versiculo, round(total / taxa, 2)])
            pausa = np.zeros(int(taxa * 0.35), dtype=np.float32)
            blocos += [amostras.astype(np.float32), pausa]
            total += len(amostras) + len(pausa)
        os.makedirs(os.path.dirname(base), exist_ok=True)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(taxa), "-ac", "1", "-i", "-", "-b:a", "48k", base + ".mp3"],
            input=np.concatenate(blocos).tobytes(), check=True,
        )
        json.dump({"duracao": round(total / taxa, 2), "versiculos": marcas}, open(base + ".json", "w"), separators=(",", ":"))
        print(tipo, cap, pasta, round(total / taxa), "s", flush=True)
print("completo:", tipo)
