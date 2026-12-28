import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { parsePassage } from "@/lib/bible";
import { supabase } from "@/lib/supabase";

export function usePassageNotes() {
  return useQuery({
    queryKey: ["passage-notes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("passage_notes").select("passage, explanation");
      if (error) throw new Error("Não foi possível carregar as explicações.");
      return data as { passage: string; explanation: string }[];
    },
  });
}

/** Referência tocável: abre a explicação da passagem. */
export function PassageLink({ passage }: { passage: string }) {
  const [open, setOpen] = useState(false);
  const notes = usePassageNotes();
  const p = parsePassage(passage);
  if (!p) return <span>{passage}</span>;
  const note = notes.data?.find((n) => n.passage === passage);
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-sm font-semibold text-gold underline">
        {p.label}
      </button>
      {open ? (
        <div className="mt-2 rounded-2xl bg-secondary p-3 text-base leading-relaxed">
          <p>{note?.explanation ?? (notes.isError ? notes.error.message : notes.isPending ? "Carregando…" : "Ainda sem explicação.")}</p>
          <Link to="/biblia" search={{ livro: p.book, cap: p.chapter }} className="mt-2 inline-block text-sm underline">
            Abrir o capítulo
          </Link>
        </div>
      ) : null}
    </div>
  );
}
