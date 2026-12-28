import { X } from "lucide-react";
import { useState } from "react";

import { BOOKS } from "@/lib/bible";

const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function BookPicker({ onPick, onClose }: { onPick: (code: string) => void; onClose: () => void }) {
  const [term, setTerm] = useState("");
  const found = BOOKS.filter((b) => plain(b.name).includes(plain(term.trim())));
  return (
    <div role="dialog" aria-modal="true" aria-label="Escolher livro" className="fixed inset-0 z-30 flex flex-col bg-background">
      <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-6 py-4">
        <input
          autoFocus
          aria-label="Buscar livro"
          placeholder="Buscar livro…"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          className="h-12 flex-1 rounded-2xl border bg-card px-4 text-base"
        />
        <button type="button" aria-label="Fechar" onClick={onClose} className="rounded-full border bg-card p-3">
          <X className="size-5" />
        </button>
      </div>
      <ul className="mx-auto w-full max-w-xl flex-1 overflow-y-auto px-6 pb-8">
        {found.map((b) => (
          <li key={b.code}>
            <button type="button" onClick={() => onPick(b.code)} className="w-full border-b py-3 text-left text-lg">
              {b.name}
            </button>
          </li>
        ))}
        {found.length === 0 ? <li className="py-6 text-muted-foreground">Nenhum livro com esse nome.</li> : null}
      </ul>
    </div>
  );
}
