import { createFileRoute, Link } from "@tanstack/react-router";

import { Panel } from "@/components/journey-state";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth";
import { BOOKS } from "@/lib/bible";
import { useVerseMarks } from "@/lib/marks";
import { FONT_MAX, FONT_MIN, setPrefs, usePrefs } from "@/lib/prefs";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/_authenticated/conta")({ component: Conta });

function Conta() {
  const email = useSession()?.user.email ?? "Sua conta";
  const prefs = usePrefs();
  const marks = useVerseMarks();
  return (
    <div className="pt-2">
      <h1 className="text-3xl font-medium">Conta</h1>
      <Panel className="mt-6">
        <p className="truncate text-lg font-semibold">{email}</p>
        <Button variant="outline" className="mt-6 h-12 w-full rounded-full text-base" onClick={() => void supabase.auth.signOut()}>
          Sair
        </Button>
      </Panel>
      <Panel className="mt-6">
        <h2 className="text-lg font-medium">Aparência</h2>
        {([["dark", "Modo escuro"], ["contrast", "Alto contraste"]] as const).map(([key, label]) => (
          <label key={key} className="mt-4 flex items-center justify-between">
            {label}
            <input type="checkbox" role="switch" className="size-6 accent-gold" checked={prefs[key]} onChange={(e) => setPrefs({ [key]: e.target.checked })} />
          </label>
        ))}
        <label className="mt-4 block">
          Tamanho da letra da Bíblia: {prefs.fontSize}
          <input type="range" min={FONT_MIN} max={FONT_MAX} value={prefs.fontSize} onChange={(e) => setPrefs({ fontSize: Number(e.target.value) })} className="mt-2 w-full accent-gold" />
        </label>
      </Panel>
      <Panel className="mt-6">
        <h2 className="text-lg font-medium">Meus versículos</h2>
        {marks.isError ? <p className="mt-2 text-sm">{marks.error.message}</p> : null}
        {marks.data?.length === 0 ? <p className="mt-2 text-muted-foreground">Toque em um versículo na Bíblia para favoritar ou anotar.</p> : null}
        <ul className="divide-y">
          {marks.data?.map((m) => (
            <li key={`${m.book}-${m.chapter}-${m.verse}`} className="py-3">
              <Link to="/biblia" search={{ livro: m.book, cap: m.chapter }} className="font-semibold underline">
                {m.favorite ? "★ " : ""}{BOOKS.find((b) => b.code === m.book)?.name} {m.chapter}:{m.verse}
              </Link>
              {m.note ? <p className="mt-1 whitespace-pre-wrap text-sm">{m.note}</p> : null}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
