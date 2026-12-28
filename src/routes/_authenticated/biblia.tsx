import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { LoadError, Loading, Panel } from "@/components/journey-state";
import { PassageLink, usePassageNotes } from "@/components/passage-link";
import { Button } from "@/components/ui/button";
import { BOOKS, LOCKED_VERSIONS } from "@/lib/bible";
import { loadBookData, type StudyNote } from "@/lib/bible-data";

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
  const text = verses.data?.[cap - 1];
  const chapterNotes = studyNotes.data?.[String(cap)] ?? [];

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
          <select aria-label="Livro" className={select} value={livro} onChange={(e) => void navigate({ search: { livro: e.target.value, cap: 1 } })}>
            {BOOKS.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
          </select>
          <select aria-label="Capítulo" className={select} value={cap} onChange={(e) => go(Number(e.target.value))}>
            {Array.from({ length: book.chapters }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </div>
      </div>
      <h2 className="mt-8 text-2xl font-medium">{book.name} {cap}</h2>
      {verses.isError ? <LoadError message={verses.error.message} /> : !text ? <Loading /> : (
        <div className="mt-4 space-y-2 font-display text-lg leading-relaxed">
          {text.map((verse, i) => <p key={i}><sup className="mr-1 text-gold">{i + 1}</sup>{verse}</p>)}
        </div>
      )}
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
