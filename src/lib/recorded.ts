import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";

/** Livros com narração gravada em public/audio (gerada por scripts/gerar_audio.py). */
export const RECORDED_BOOKS = ["JHN"];

export type Track = { url: string; duracao: number; versiculos: [number, number][] };

async function loadTrack(base: string): Promise<Track> {
  const res = await fetch(`${base}.json`);
  if (!res.ok) throw new Error("sem gravação");
  // Se o arquivo não existe, o site devolve a página inicial e o json() falha: cai na voz do aparelho.
  return { url: `${base}.mp3`, ...((await res.json()) as Omit<Track, "url">) };
}

/** Faixas gravadas do capítulo, ou null se faltar alguma. */
export function useTracks(book: string, chapter: number, kinds: ("guia" | "texto")[]) {
  return useQuery({
    queryKey: ["audio", book, chapter, kinds.join()],
    queryFn: () => Promise.all(kinds.map((k) => loadTrack(`/audio/${book}/feminina/${chapter}-${k}`))),
    enabled: RECORDED_BOOKS.includes(book),
    staleTime: Infinity,
    retry: false,
  });
}

/** Mesma interface do useSpeech; o andamento é contado em segundos. */
export function useRecorded(tracks: Track[] | undefined, rate: number) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const track = useRef(0);
  const speed = useRef(rate);
  speed.current = rate;
  const [state, setState] = useState<{ index: number; verse?: number }>({ index: 0 });
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    (i: number) => {
      const el = audio.current;
      const t = tracks?.[i];
      if (!el || !t) return;
      track.current = i;
      el.src = t.url;
    },
    [tracks],
  );

  const start = useCallback(() => {
    const el = audio.current;
    if (!el) return;
    el.playbackRate = speed.current;
    setError("");
    setPlaying(true);
    el.play().catch((e: Error) => {
      if (e.name === "AbortError") return;
      setPlaying(false);
      setError("Não consegui tocar o áudio. Confira a internet e toque de novo.");
    });
  }, []);

  const reset = useCallback(() => {
    audio.current?.pause();
    setPlaying(false);
    setState({ index: 0 });
    load(0);
  }, [load]);

  useEffect(() => {
    if (!tracks?.length) return;
    const el = new Audio();
    el.preload = "none";
    audio.current = el;
    el.ontimeupdate = () => {
      const i = track.current;
      const before = tracks.slice(0, i).reduce((s, t) => s + t.duracao, 0);
      const verse = tracks[i]?.versiculos.filter(([, at]) => at <= el.currentTime + 0.05).pop()?.[0];
      setState({ index: Math.floor(before + el.currentTime), ...(verse ? { verse } : {}) });
    };
    el.onended = () => {
      if (tracks[track.current + 1]) {
        load(track.current + 1);
        start();
      } else reset();
    };
    // Pausa vinda de fora (ligação, tela de bloqueio, fone).
    el.onpause = () => {
      if (!el.ended) setPlaying(false);
    };
    el.onplay = () => setPlaying(true);
    reset();
    return () => {
      el.onpause = el.onended = el.ontimeupdate = el.onplay = null;
      el.pause();
      el.removeAttribute("src");
      audio.current = null;
    };
  }, [tracks, load, start, reset]);

  return {
    index: state.index,
    total: Math.ceil(tracks?.reduce((s, t) => s + t.duracao, 0) ?? 0),
    playing,
    error,
    current: playing && state.verse ? { verse: state.verse } : undefined,
    play: start,
    pause: () => audio.current?.pause(),
    stop: reset,
    restart: (next: number) => {
      if (audio.current) audio.current.playbackRate = next;
    },
  };
}
