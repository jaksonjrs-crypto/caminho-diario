import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/entrar")({
  validateSearch: (s: Record<string, unknown>): { criar?: boolean } => (s["criar"] ? { criar: true } : {}),
  component: Entrar,
});

const field = "mt-1 h-12 w-full rounded-2xl border bg-card px-4 text-base";

function Entrar() {
  const { criar } = Route.useSearch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const credentials = { email, password };
    const { data, error } = criar
      ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: `${location.origin}/hoje` } })
      : await supabase.auth.signInWithPassword(credentials);
    setBusy(false);
    if (error) {
      setMessage(criar ? "Não foi possível criar a conta. Confira o e-mail e a senha." : "E-mail ou senha incorretos, ou e-mail ainda não confirmado.");
    } else if (data.session) {
      await navigate({ to: "/hoje" });
    } else {
      setMessage("Enviamos um link de confirmação para o seu e-mail.");
    }
  }

  return (
    <div className="min-h-screen bg-dawn">
      <form onSubmit={submit} className="mx-auto max-w-sm px-6 py-16">
        <h1 className="text-3xl font-medium">{criar ? "Criar conta" : "Entrar"}</h1>
        <label className="mt-6 block text-sm font-semibold">
          E-mail
          <input className={field} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          Senha
          <input className={field} type="password" required minLength={6} autoComplete={criar ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {message ? <p role="alert" className="mt-4 text-sm">{message}</p> : null}
        <Button type="submit" disabled={busy} className="mt-6 h-12 w-full rounded-full text-base">
          {busy ? "Aguarde…" : criar ? "Criar conta" : "Entrar"}
        </Button>
        <p className="mt-4 text-center text-sm">
          <Link to="/entrar" search={criar ? {} : { criar: true }} className="underline">
            {criar ? "Já tenho conta" : "Ainda não tenho conta"}
          </Link>
        </p>
      </form>
    </div>
  );
}
