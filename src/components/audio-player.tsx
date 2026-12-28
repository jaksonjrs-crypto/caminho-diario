import { Pause, Play, Square } from "lucide-react";

import { setPrefs } from "@/lib/prefs";
import { speechSupported, type useSpeech } from "@/lib/speech";

export type AudioMode = "explicacao" | "capitulo" | "tudo";

const LABELS: Record<AudioMode, string> = { tudo: "Explicação + texto", explicacao: "Só explicação", capitulo: "Só o texto" };
const RATES = [0.8, 1, 1.2, 1.4];

export function AudioPlayer({
  speech,
  recorded,
  total,
  rate,
  mode,
  modes,
  onMode,
}: {
  speech: Pick<ReturnType<typeof useSpeech>, "index" | "playing" | "error" | "play" | "pause" | "stop" | "restart">;
  recorded?: boolean;
  total: number;
  rate: number;
  mode: AudioMode;
  modes: AudioMode[];
  onMode: (m: AudioMode) => void;
}) {
  if (!recorded && !speechSupported)
    return <p className="mt-4 text-sm text-muted-foreground">Este navegador não tem leitura em voz alta. Abra no Chrome ou no Safari.</p>;
  return (
    <div className="mt-4 rounded-3xl border bg-card p-4 shadow-soft">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={speech.playing ? speech.pause : speech.play}
          disabled={total === 0}
          aria-label={speech.playing ? "Pausar áudio" : "Ouvir capítulo"}
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"
        >
          {speech.playing ? <Pause className="size-6" /> : <Play className="size-6" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{speech.playing ? "Ouvindo…" : speech.index > 0 ? "Pausado" : "Ouvir"}</p>
          <progress aria-label="Andamento do áudio" className="h-1.5 w-full accent-gold" max={Math.max(total, 1)} value={speech.playing || speech.index > 0 ? speech.index + 1 : 0} />
        </div>
        <button type="button" aria-label="Parar áudio" onClick={speech.stop} className="rounded-full border p-3">
          <Square className="size-4" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {modes.length > 1
          ? modes.map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => onMode(m)} className="rounded-full border px-3 py-1.5 text-sm aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:font-semibold">
                {LABELS[m]}
              </button>
            ))
          : null}
        <button
          type="button"
          onClick={() => {
            const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length]!;
            setPrefs({ rate: next });
            speech.restart(next);
          }}
          className="ml-auto rounded-full border px-3 py-1.5 text-sm"
        >
          Velocidade {String(rate).replace(".", ",")}×
        </button>
      </div>
      {speech.error ? <p role="alert" className="mt-2 text-sm text-destructive">{speech.error}</p> : null}
    </div>
  );
}
