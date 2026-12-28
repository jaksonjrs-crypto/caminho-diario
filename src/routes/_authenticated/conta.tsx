import { createFileRoute } from "@tanstack/react-router";

import { Panel } from "@/components/journey-state";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/_authenticated/conta")({ component: Conta });

function Conta() {
  const email = useSession()?.user.email ?? "Sua conta";
  return (
    <div className="pt-2">
      <h1 className="text-3xl font-medium">Conta</h1>
      <Panel className="mt-6">
        <p className="truncate text-lg font-semibold">{email}</p>
        <Button variant="outline" className="mt-6 h-12 w-full rounded-full text-base" onClick={() => void supabase.auth.signOut()}>
          Sair
        </Button>
      </Panel>
    </div>
  );
}
