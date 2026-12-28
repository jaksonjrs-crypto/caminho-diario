import { useCallback, useEffect, useRef, useState } from "react";

export type SpeechPart = { text: string; verse?: number };

export const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

/** Frases curtas: o Chrome do Android corta falas longas. Os colchetes do texto não são lidos. */
export function toParts(text: string, verse?: number): SpeechPart[] {
  const clean = text.replace(/[[\]]/g, "").replace(/\s+/g, " ").trim();
  const pieces = clean.match(/[^.!?;:]+[.!?;:]*/g) ?? [clean];
  const out: string[] = [];
  for (const piece of pieces) {
    const last = out[out.length - 1];
    if (last !== undefined && last.length + piece.length < 200) out[out.length - 1] = last + piece;
    else out.push(piece);
  }
  return out.map((t) => ({ text: t.trim(), ...(verse ? { verse } : {}) }));
}

export function useSpeech(parts: SpeechPart[], rate: number) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const run = useRef(0);

  const halt = useCallback(() => {
    run.current += 1;
    if (speechSupported) window.speechSynthesis.cancel();
  }, []);

  const speakFrom = useCallback(
    (start: number, speed: number) => {
      halt();
      const mine = run.current;
      const voice = window.speechSynthesis
        .getVoices()
        .filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith("pt"))
        .sort((a, b) => Number(/br/i.test(b.lang)) - Number(/br/i.test(a.lang)))[0];
      const next = (i: number) => {
        const part = parts[i];
        if (!part) {
          setPlaying(false);
          setIndex(0);
          return;
        }
        setIndex(i);
        const u = new SpeechSynthesisUtterance(part.text);
        u.lang = "pt-BR";
        u.rate = speed;
        if (voice) u.voice = voice;
        u.onend = () => {
          if (run.current === mine) next(i + 1);
        };
        u.onerror = (e) => {
          if (run.current !== mine || e.error === "canceled" || e.error === "interrupted") return;
          setPlaying(false);
          setError("Este navegador não conseguiu falar o texto. Tente abrir no Chrome ou no Safari.");
        };
        window.speechSynthesis.speak(u);
      };
      setError("");
      setPlaying(true);
      next(start);
    },
    [parts, halt],
  );

  // Trocou o conteúdo (capítulo ou modo) ou saiu da tela: para o áudio.
  useEffect(() => {
    setPlaying(false);
    setIndex(0);
    return halt;
  }, [parts, halt]);

  return {
    index,
    playing,
    error,
    current: playing ? parts[index] : undefined,
    play: () => speakFrom(index, rate),
    pause: () => {
      halt();
      setPlaying(false);
    },
    stop: () => {
      halt();
      setPlaying(false);
      setIndex(0);
    },
    restart: (speed: number) => {
      if (playing) speakFrom(index, speed);
    },
  };
}
