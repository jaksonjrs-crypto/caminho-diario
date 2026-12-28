import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Moon, NotebookPen, Star, Sun } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AudioPlayer, type AudioMode } from "@/components/audio-player";
import { BookPicker } from "@/components/book-picker";
import { LoadError, Loading, Panel } from "@/components/journey-state";
import { PassageLink, usePassageNotes } from "@/components/passage-link";
import { Button } from "@/components/ui/button";
import { VerseSheet } from "@/components/verse-sheet";
import { BOOKS, LOCKED_VERSIONS } from "@/lib/bible";
import { GUIDED_BOOKS, loadBookData, loadGuide, type StudyNote } from "@/lib/bible-data";
import { useVerseMarks } from "@/lib/marks";
import { FONT_MAX, FONT_MIN, setPrefs, usePrefs } from "@/lib/prefs";
import { useRecorded, useTracks } from "@/lib/recorded";
import { toParts, useSpeech } from "@/lib/speech";

export const Route = createFileRoute("/_authenticated/biblia")({
  validateSearch: (s: Record<string, unknown>): { livro?: string; cap?: number } => {
    const out: { livro?: string; cap?: number } = {};
    const book = BOOKS.find((b) => b.code === s["livro"]);
    const cap = Number(s["cap"]);
    if (book) out.livro = book.code;
    if (Number.isInteger(cap) && cap >= 1 && cap <= (book?.chapters ?? 50)) out.cap = cap;
    return out;
  },
  component: Biblia,
});

const select = "h-11 w-full rounded-2xl border bg-card px-3 text-base";

function Biblia() {
  const { livro = "GEN", cap = 1 } = Route.useSearch();
  const navigate = useNavigate({ from: "/biblia" });
  const book = BOOKS.find((b) => b.code === livro)!;

  const notes = usePassageNotes();
  const here = notes.data?.filter((n) => n.passage.startsWith(`${livro} ${cap}:`)) ?? [];

  const verses = useQuery({
    queryKey: ["biblia", livro],
    queryFn: () => loadBookData<string[][]>("biblia", livro),
    staleTime: Infinity,
  });
  const studyNotes = useQuery({
    queryKey: ["notas", livro],
    queryFn: () => loadBookData<Record<string, StudyNote[]>>("notas", livro),
    staleTime: Infinity,
  });
  const guided = GUIDED_BOOKS.includes(livro);
  const guide = useQuery({ queryKey: ["guia", livro], queryFn: () => loadGuide(livro), staleTime: Infinity, enabled: guided });
  const chapterGuide = guided ? guide.data?.capitulos[cap - 1] : undefined;
  const marks = useVerseMarks();
  const prefs = usePrefs();
  const [picking, setPicking] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [mode, setMode] = useState<AudioMode>("tudo");
  const text = verses.data?.[cap - 1];
  const chapterNotes = studyNotes.data?.[String(cap)] ?? [];

  const activeMode: AudioMode = chapterGuide ? mode : "capitulo";
  const parts = useMemo(() => {
    if (!text) return [];
    const intro = chapterGuide
      ? [
          ...toParts(`${book.name}, capítulo ${cap}. Contexto histórico. ${chapterGuide.contexto}`),
          ...toParts(`Explicação. ${chapterGuide.explicacao}`),
        ]
      : [];
    const reading = [
      ...toParts(chapterGuide && activeMode === "tudo" ? "Agora, o texto bíblico." : `${book.name}, capítulo ${cap}.`),
      ...text.flatMap((v, i) => toParts(v, i + 1)),
    ];
    return activeMode === "explicacao" ? intro : activeMode === "tudo" ? [...intro, ...reading] : reading;
  }, [text, chapterGuide, activeMode, book.name, cap]);
  const tracks = useTracks(livro, cap, activeMode === "explicacao" ? ["guia"] : activeMode === "capitulo" ? ["texto"] : ["guia", "texto"]);
  const spoken = useSpeech(parts, prefs.rate);
  const recorded = useRecorded(tracks.data, prefs.rate);
  // Voz gravada quando existe; senão, a voz do aparelho.
  const speech = tracks.data ? recorded : spoken;
  const total = tracks.data ? recorded.total : parts.length;
  const reading = speech.current?.verse;
  useEffect(() => {
    if (reading) document.getElementById(`v${reading}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [reading]);

  const markOf = (verse: number) => marks.data?.find((m) => m.book === livro && m.chapter === cap && m.verse === verse);
  const renderVerse = (verse: string, n: number) => {
    const said = guide.data && guided ? guide.data.jesus[`${cap}:${n}`] : undefined;
    let rest = verse;
    const out: React.ReactNode[] = [];
    for (const piece of said ? [said].flat() : []) {
      const at = rest.indexOf(piece);
      if (at < 0) continue;
      out.push(rest.slice(0, at), <span key={out.length} className="text-jesus">{piece}</span>);
      rest = rest.slice(at + piece.length);
    }
    out.push(rest);
    return out;
  };

  const go = (nextCap: number) => void navigate({ search: { livro, cap: nextCap } });

  return (
    <div className="pt-2">
      <h1 className="text-3xl font-medium">Bíblia</h1>
      <div className="mt-4 space-y-3">
        <select aria-label="Tradução" className={select} defaultValue="blivre">
          <option value="blivre">Bíblia Livre</option>
          {["Nova Bíblia Viva", "Bíblia Portuguesa Mundial"].map((v) => <option key={v} disabled>{v} (em breve)</option>)}
          {LOCKED_VERSIONS.map((v) => <option key={v} disabled>{v} (em breve)</option>)}
        </select>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3">
          <button type="button" aria-label="Livro" onClick={() => setPicking(true)} className={`${select} flex items-center justify-between text-left`}>
            {book.name} <ChevronDown className="size-4" aria-hidden />
          </button>
          <select aria-label="Capítulo" className={select} value={cap} onChange={(e) => go(Number(e.target.value))}>
            {Array.from({ length: book.chapters }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </div>
      </div>
      {picking ? (
        <BookPicker
          onClose={() => setPicking(false)}
          onPick={(code) => {
            setPicking(false);
            void navigate({ search: { livro: code, cap: 1 } });
          }}
        />
      ) : null}
      <AudioPlayer speech={speech} recorded={Boolean(tracks.data)} total={total} rate={prefs.rate} mode={activeMode} modes={chapterGuide ? ["tudo", "explicacao", "capitulo"] : ["capitulo"]} onMode={setMode} />
      {chapterGuide ? (
        <Panel className="mt-4">
          <details key={`${livro}-${cap}`}>
            <summary className="cursor-pointer text-lg font-medium">Contexto e explicação do capítulo</summary>
            <h3 className="mt-4 font-semibold">Contexto histórico</h3>
            <p className="mt-1 leading-relaxed">{chapterGuide.contexto}</p>
            <h3 className="mt-4 font-semibold">Explicação</h3>
            <p className="mt-1 leading-relaxed">{chapterGuide.explicacao}</p>
            <p className="mt-3 text-xs text-muted-foreground">Texto escrito por IA, para apoio. Confira na Bíblia e com sua liderança.</p>
          </details>
        </Panel>
      ) : !guided ? (
        <p className="mt-3 text-sm text-muted-foreground">A explicação em áudio está, por enquanto, só no Evangelho de João.</p>
      ) : guide.isError ? <LoadError message={guide.error.message} /> : null}
      <div className="mt-8 flex items-center gap-2">
        <h2 className="mr-auto text-2xl font-medium">{book.name} {cap}</h2>
        <button type="button" aria-label="Diminuir letra" disabled={prefs.fontSize <= FONT_MIN} onClick={() => setPrefs({ fontSize: prefs.fontSize - 1 })} className="size-10 rounded-full border bg-card text-sm disabled:opacity-40">A−</button>
        <button type="button" aria-label="Aumentar letra" disabled={prefs.fontSize >= FONT_MAX} onClick={() => setPrefs({ fontSize: prefs.fontSize + 1 })} className="size-10 rounded-full border bg-card text-lg disabled:opacity-40">A+</button>
        <button type="button" aria-label="Modo escuro" aria-pressed={prefs.dark} onClick={() => setPrefs({ dark: !prefs.dark })} className="flex size-10 items-center justify-center rounded-full border bg-card">
          {prefs.dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Toque em um versículo para favoritar, anotar ou enviar.</p>
      {verses.isError ? <LoadError message={verses.error.message} /> : !text ? <Loading /> : (
        <div className="mt-3 space-y-2 font-display leading-relaxed" style={{ fontSize: prefs.fontSize }}>
          {text.map((verse, i) => {
            const mark = markOf(i + 1);
            return (
              <p
                key={i}
                id={`v${i + 1}`}
                role="button"
                tabIndex={0}
                onClick={() => setSelected(i + 1)}
                onKeyDown={(e) => e.key === "Enter" && setSelected(i + 1)}
                className={`cursor-pointer rounded-lg px-1 ${reading === i + 1 ? "bg-accent" : mark?.favorite ? "bg-secondary" : ""}`}
              >
                <sup className="mr-1 text-gold">{i + 1}</sup>
                {renderVerse(verse, i + 1)}
                {mark?.favorite ? <Star aria-label="Favorito" className="ml-1 inline size-3 fill-gold text-gold" /> : null}
                {mark?.note ? <NotebookPen aria-label="Com anotação" className="ml-1 inline size-3 text-gold" /> : null}
              </p>
            );
          })}
        </div>
      )}
      {selected !== null && text?.[selected - 1] ? (
        <VerseSheet
          key={`${livro}-${cap}-${selected}`}
          mark={markOf(selected) ?? { book: livro, chapter: cap, verse: selected, favorite: false, note: "" }}
          reference={`${book.name} ${cap}:${selected}`}
          text={text[selected - 1]!}
          onClose={() => setSelected(null)}
        />
      ) : null}
      {here.length > 0 ? (
        <Panel className="mt-6">
          <h3 className="mb-3 text-lg font-medium">Explicações deste capítulo</h3>
          <div className="space-y-3">{here.map((n) => <PassageLink key={n.passage} passage={n.passage} />)}</div>
        </Panel>
      ) : null}
      {studyNotes.isError ? <LoadError message={studyNotes.error.message} /> : chapterNotes.length > 0 ? (
        <Panel className="mt-6">
          <h3 className="mb-3 text-lg font-medium">Notas de estudo ({chapterNotes.length})</h3>
          <div key={`${livro}-${cap}`} className="divide-y">
            {chapterNotes.map((n, i) => (
              <details key={i} className="py-2">
                <summary className="cursor-pointer py-1 font-medium">{n.t}</summary>
                <div className="mt-2 space-y-2 leading-relaxed">{n.p.map((p, j) => <p key={j}>{p}</p>)}</div>
              </details>
            ))}
          </div>
        </Panel>
      ) : null}
      <p className="mt-6 text-xs text-muted-foreground">
        Texto: Bíblia Livre (BLIVRE), © Diego Santos, Mario Sérgio e Marco Teles, licença Creative Commons Atribuição.
        Notas: <a className="underline" href="https://github.com/BibleAquifer/AquiferOpenStudyNotes">Aquifer Open Study Notes</a> © 2026 Mission Mutual,
        adaptadas das Tyndale Open Study Notes © 2023 Tyndale House Publishers,{" "}
        <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br">CC BY-SA 4.0</a>. Aqui a formatação foi simplificada.
      </p>
      <div className="mt-8 flex justify-between">
        <Button variant="outline" disabled={cap <= 1} onClick={() => go(cap - 1)}>Anterior</Button>
        <Button variant="outline" disabled={cap >= book.chapters} onClick={() => go(cap + 1)}>Próximo</Button>
      </div>
    </div>
  );
}
