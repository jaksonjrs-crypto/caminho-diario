import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState } from "react";

import { LoadError, Loading } from "@/components/journey-state";
import { Button } from "@/components/ui/button";
import { useJourney } from "@/hooks/use-journey";
import { AREAS } from "@/lib/journey";
import { saveAreas } from "@/lib/journey.functions";

export const Route = createFileRoute("/_authenticated/comecar")({
  head: () => ({
    meta: [
      { title: "Seu plano — Caminho Diário" },
      { name: "description", content: "Escolha as áreas da vida em que você quer crescer." },
      { property: "og:title", content: "Seu plano — Caminho Diário" },
      { property: "og:description", content: "Escolha as áreas da vida em que você quer crescer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Comecar,
});

function Comecar() {
  const journey = useJourney();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const save = saveAreas;
  const [selected, setSelected] = useState<string[]>([]);
  const mutation = useMutation({
    mutationFn: (areas: string[]) => save({ data: { areas } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["journey"] });
      await navigate({ to: "/hoje" });
    },
  });

  if (journey.isError) return <LoadError message={journey.error.message} />;
  if (!journey.data) return <Loading />;
  if (journey.data.areas) return <Navigate to="/hoje" />;

  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((a) => a !== id) : [...current, id]));

  return (
    <div className="pt-4">
      <h1 className="text-3xl leading-tight font-medium text-balance">
        Onde a fé encontra a sua realidade hoje?
      </h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        Escolha uma ou mais áreas. Seu plano começa pelos dias que falam com elas.
      </p>
      <div className="mt-8 grid grid-cols-2 gap-3">
        {AREAS.map((area) => {
          const active = selected.includes(area.id);
          return (
            <button
              key={area.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(area.id)}
              className={`flex min-h-20 items-center justify-between gap-2 rounded-2xl border p-4 text-left font-semibold transition-colors ${
                active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"
              }`}
            >
              {area.label}
              {active ? <Check className="size-4 shrink-0" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      {mutation.isError ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {mutation.error.message}
        </p>
      ) : null}
      <Button
        className="mt-8 h-13 w-full rounded-full bg-primary-gradient text-base font-semibold shadow-soft"
        disabled={selected.length === 0 || mutation.isPending}
        onClick={() => mutation.mutate(selected)}
      >
        {mutation.isPending ? "Criando…" : "Criar meu plano"}
      </Button>
    </div>
  );
}
