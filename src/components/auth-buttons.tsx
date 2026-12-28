import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function AuthButtons() {
  return (
    <div className="flex flex-col gap-3">
      <Button asChild className="h-13 rounded-full bg-primary-gradient text-base font-semibold shadow-soft">
        <Link to="/entrar" search={{ criar: true }}>Começar minha jornada</Link>
      </Button>
      <Button asChild variant="ghost" className="h-11 rounded-full text-base">
        <Link to="/entrar">Já tenho conta — Entrar</Link>
      </Button>
    </div>
  );
}
