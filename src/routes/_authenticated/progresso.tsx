import { createFileRoute } from "@tanstack/react-router";
import { Check, Lock } from "lucide-react";

import { LoadError, Loading, Panel } from "@/components/journey-state";
import { useJourney, useToday } from "@/hooks/use-journey";
import { TOTAL_DAYS, planFor, streak } from "@/lib/journey";

export const Route = createFileRoute("/_authenticated/progresso")({
  head: () => ({
    meta: [
      { title: "Progresso — Caminho Diário" },
      { name: "description", content: "Os dias que você já percorreu, com resumos e suas anotações." },
      { property: "og:title", content: "Progresso — Caminho Diário" },
      { property: "og:description", content: "Os dias que você já percorreu no Caminho Diário." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Progresso,
});

function Progresso() {
  const journey = useJourney();
  const today = useToday();

  if (journey.isError) return <LoadError message={journey.error.message} />;
  if (!journey.data || !today) return <Loading />;

  const { areas, entries } = journey.data;
  const plan = planFor(areas ?? []);
  const completed = entries.filter((entry) => entry.completedOn !== null);
  const days = streak(entries, today);

  return (
    <div className="pt-2">
      <h1 className="text-3xl font-medium">Seu progresso</h1>
      <p className="mt-2 text-muted-foreground">Celebre cada passo. Sem culpa pelos dias que faltaram.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Panel>
          <p className="font-display text-4xl text-primary">
            {completed.length}
            <span className="text-xl text-muted-foreground">/{TOTAL_DAYS}</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">dias concluídos</p>
        </Panel>
        <Panel>
          <p className="font-display text-4xl text-gold">{days}</p>
          <p className="mt-1 text-sm text-muted-foreground">{days === 1 ? "dia seguido" : "dias seguidos"}</p>
        </Panel>
      </div>

      <h2 className="mt-10 text-2xl font-medium">Resumo dos dias</h2>
      <ol className="mt-4 space-y-3">
        {plan.map((day, index) => {
          const entry = completed.find((item) => item.dayNumber === index + 1);
          return (
            <li key={day.id} className={`rounded-3xl border p-5 ${entry ? "bg-card shadow-soft" : "bg-transparent"}`}>
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                    entry ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {entry ? <Check className="size-4" aria-hidden /> : <Lock className="size-4" aria-hidden />}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-widest text-gold uppercase">Dia {index + 1}</p>
                  <h3 className={`truncate text-lg font-medium ${entry ? "" : "text-muted-foreground"}`}>
                    {day.theme}
                  </h3>
                </div>
              </div>
              {entry ? (
                <div className="mt-4 space-y-3 text-sm leading-relaxed">
                  <p>
                    <span className="font-semibold">{day.verseRef}. </span>
                    <span className="text-muted-foreground">{day.summary}</span>
                  </p>
                  {entry.reflection ? (
                    <p className="rounded-2xl bg-secondary p-3">
                      <span className="font-semibold">Sua reflexão: </span>
                      {entry.reflection}
                    </p>
                  ) : null}
                  {entry.gratitude ? (
                    <p className="rounded-2xl bg-secondary p-3">
                      <span className="font-semibold">Sua gratidão: </span>
                      {entry.gratitude}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
