import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { BarChart3, BookOpen, GraduationCap, Sparkles, Sunrise, UserRound } from "lucide-react";
import { useEffect } from "react";

import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/" });
  },
  component: AppLayout,
});

const tabs = [
  { to: "/hoje", label: "Hoje", icon: Sunrise },
  { to: "/biblia", label: "Bíblia", icon: BookOpen },
  { to: "/estudar", label: "Estudar", icon: GraduationCap },
  { to: "/progresso", label: "Progresso", icon: BarChart3 },
  { to: "/conta", label: "Conta", icon: UserRound },
] as const;

function AppLayout() {
  const navigate = useNavigate();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") void navigate({ to: "/" });
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-dawn">
      <header className="mx-auto flex max-w-xl items-center gap-2 px-6 py-5">
        <Sparkles className="size-5 text-gold" aria-hidden />
        <span className="font-display text-xl font-medium">Caminho Diário</span>
      </header>
      <main className="mx-auto max-w-xl px-6 pb-28">
        <Outlet />
      </main>
      <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 border-t bg-card/95 backdrop-blur-sm">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {tabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className="flex flex-col items-center gap-1 py-3 text-xs font-semibold text-muted-foreground"
              activeProps={{ className: "text-primary" }}
            >
              <tab.icon className="size-5" aria-hidden />
              {tab.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
