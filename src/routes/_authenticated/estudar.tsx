import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { LoadError, Loading, Panel } from "@/components/journey-state";
import { PassageLink } from "@/components/passage-link";
import { supabase } from "@/lib/supabase";

const TABS = [
  { id: "devocionais", label: "Devocionais" },
  { id: "dicionario", label: "Dicionário" },
  { id: "estudos", label: "Estudos" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export const Route = createFileRoute("/_authenticated/estudar")({
  validateSearch: (s: Record<string, unknown>): { aba?: Tab } => {
    const found = TABS.find((t) => t.id === s["aba"]);
    return found ? { aba: found.id } : {};
  },
  component: Estudar,
});

function Estudar() {
  const { aba = "devocionais" } = Route.useSearch();
  const navigate = useNavigate({ from: "/estudar" });
  return (
    <div className="pt-2">
      <h1 className="text-3xl font-medium">Estudar</h1>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={aba === t.id} onClick={() => void navigate({ search: { aba: t.id } })}
            className={`rounded-full border py-2 text-sm font-semibold ${aba === t.id ? "bg-primary text-primary-foreground" : "bg-card"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-6 space-y-3">
        {aba === "devocionais" ? <Devocionais /> : aba === "dicionario" ? <Dicionario /> : <Estudos />}
      </div>
    </div>
  );
}

const fail = () => new Error("Não foi possível carregar o conteúdo.");
const card = "rounded-3xl border bg-card p-5 shadow-soft";
const summary = "cursor-pointer text-lg font-semibold";

function Devocionais() {
  const query = useQuery({
    queryKey: ["devotionals"],
    queryFn: async () => {
      const { data, error } = await supabase.from("devotionals").select("*").order("position");
      if (error) throw fail();
      return data;
    },
  });
  if (query.isError) return <LoadError message={query.error.message} />;
  if (!query.data) return <Loading />;
  return query.data.map((d) => (
    <details key={d.slug} className={card}>
      <summary className={summary}>{d.title}</summary>
      <div className="mt-3 space-y-3 leading-relaxed">
        <PassageLink passage={d.passage} />
        <p>{d.body}</p>
        <p className="italic">{d.prayer}</p>
        <p><strong>Na prática: </strong>{d.practice}</p>
      </div>
    </details>
  ));
}

const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function Dicionario() {
  const [text, setText] = useState("");
  const query = useQuery({
    queryKey: ["dictionary"],
    queryFn: async () => {
      const { data, error } = await supabase.from("dictionary_terms").select("*").order("slug");
      if (error) throw fail();
      return data;
    },
  });
  if (query.isError) return <LoadError message={query.error.message} />;
  if (!query.data) return <Loading />;
  const found = query.data.filter((t) => plain(t.term).includes(plain(text)));
  return (
    <>
      <input aria-label="Buscar palavra" placeholder="Buscar palavra" value={text} onChange={(e) => setText(e.target.value)}
        className="h-12 w-full rounded-2xl border bg-card px-4 text-base" />
      {found.length === 0 ? <Panel>Nenhuma palavra encontrada.</Panel> : null}
      {found.map((t) => (
        <details key={t.slug} className={card}>
          <summary className={summary}>{t.term}</summary>
          <p className="my-3 leading-relaxed">{t.definition}</p>
          <div className="flex flex-wrap gap-3">{t.passages.map((p: string) => <PassageLink key={p} passage={p} />)}</div>
        </details>
      ))}
    </>
  );
}

function Estudos() {
  const query = useQuery({
    queryKey: ["studies"],
    queryFn: async () => {
      const { data, error } = await supabase.from("studies").select("*, study_sections(*)").order("position");
      if (error) throw fail();
      return data;
    },
  });
  if (query.isError) return <LoadError message={query.error.message} />;
  if (!query.data) return <Loading />;
  return query.data.map((s) => (
    <details key={s.slug} className={card}>
      <summary className={summary}>{s.title}</summary>
      <p className="mt-2 text-muted-foreground">{s.summary}</p>
      {[...s.study_sections].sort((a, b) => a.position - b.position).map((part) => (
        <section key={part.position} className="mt-5 border-t pt-4 leading-relaxed">
          <h3 className="text-lg font-medium">{part.heading}</h3>
          <PassageLink passage={part.passage} />
          <p className="mt-2">{part.body}</p>
          <p className="mt-2 rounded-2xl bg-secondary p-3"><strong>Pense: </strong>{part.question}</p>
        </section>
      ))}
    </details>
  ));
}
