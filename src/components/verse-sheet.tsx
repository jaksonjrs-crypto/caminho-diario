import { Copy, Share2, Star, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useSaveMark, type VerseMark } from "@/lib/marks";

export function VerseSheet({ mark, reference, text, onClose }: { mark: VerseMark; reference: string; text: string; onClose: () => void }) {
  const save = useSaveMark();
  const [favorite, setFavorite] = useState(mark.favorite);
  const [note, setNote] = useState(mark.note);
  const [status, setStatus] = useState("");
  const quote = `“${text}”\n${reference} (Bíblia Livre)`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(quote);
      setStatus("Copiado.");
    } catch {
      setStatus("Não foi possível copiar.");
    }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ text: quote });
    } catch {
      // a pessoa fechou a janela de compartilhar
    }
  };
  const persist = (next: Partial<VerseMark>, done: string) =>
    save.mutate(
      { ...mark, favorite, note: note.trim(), ...next },
      { onSuccess: () => setStatus(done), onError: (e) => setStatus(e.message) },
    );

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={reference} onClick={(e) => e.stopPropagation()} className="mx-auto max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border bg-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">{reference}</h3>
          <button type="button" aria-label="Fechar" onClick={onClose} className="p-2"><X className="size-5" /></button>
        </div>
        <p className="mt-2 font-display leading-relaxed">{text}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            className="h-12"
            aria-pressed={favorite}
            onClick={() => {
              setFavorite(!favorite);
              persist({ favorite: !favorite }, favorite ? "Removido dos favoritos." : "Salvo nos favoritos.");
            }}
          >
            <Star className={favorite ? "fill-gold text-gold" : ""} /> Favorito
          </Button>
          <Button variant="outline" className="h-12" onClick={() => void share()}><Share2 /> Enviar</Button>
          <Button variant="outline" className="h-12" onClick={() => void copy()}><Copy /> Copiar</Button>
        </div>
        <label className="mt-4 block text-sm font-semibold">
          Sua anotação
          <textarea value={note} maxLength={4000} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-1 w-full rounded-2xl border bg-background p-3 text-base font-normal" />
        </label>
        <Button className="mt-2 h-12 w-full rounded-full" disabled={save.isPending} onClick={() => persist({}, "Anotação salva.")}>Salvar anotação</Button>
        <p role="status" className="mt-2 min-h-5 text-sm text-muted-foreground">{status}</p>
      </div>
    </div>
  );
}
