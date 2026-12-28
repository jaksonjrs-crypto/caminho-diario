import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";

import { LoadError, Loading, Panel } from "@/components/journey-state";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useJourney, useToday } from "@/hooks/use-journey";
import { STEPS, TOTAL_DAYS, planFor, streak, todayStatus, type DayContent, type StepId } from "@/lib/journey";
import { saveEntry, type JourneyEntry } from "@/lib/journey.functions";

export const Route = createFileRoute("/_authenticated/hoje")({
  head: () => ({
    meta: [
      { title: "Hoje — Caminho Diário" },
      { name: "description", content: "O seu passo de hoje: oração, Escritura, ação, reflexão, quiz e gratidão." },
      { property: "og:title", content: "Hoje — Caminho Diário" },
      { property: "og:description", content: "O seu passo de hoje no Caminho Diário." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Hoje,
});

function Hoje() {
  const journey = useJourney();
  const today = useToday();

  if (journey.isError) return <LoadError message={journey.error.message} />;
  if (!journey.data || !today) return <Loading />;
  if (!journey.data.areas) return <Navigate to="/comecar" />;

  const { areas, entries } = journey.data;
  const plan = planFor(areas);
  const status = todayStatus(entries, today);

  if (status.kind === "finished") {
    return (
      <Panel className="mt-4 text-center">
        <p className="text-sm font-semibold tracking-widest text-gold uppercase">Jornada concluída</p>
        <h1 className="mt-3 text-3xl font-medium">Você percorreu os {TOTAL_DAYS} dias.</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          Releia suas reflexões e continue praticando o que aprendeu, um dia de cada vez.
        </p>
        <Button asChild className="mt-6 h-12 rounded-full px-8 text-base">
          <Link to="/progresso">Ver meu progresso</Link>
        </Button>
      </Panel>
    );
  }

  const day = plan[status.dayNumber - 1];
  if (!day) return <LoadError message="Não encontramos o dia de hoje no seu plano." />;

  if (status.kind === "rest") {
    const days = streak(entries, today);
    return (
      <Panel className="mt-4 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-7" aria-hidden />
        </span>
        <p className="mt-5 text-sm font-semibold tracking-widest text-gold uppercase">
          Dia {status.dayNumber} concluído
        </p>
        <h1 className="mt-2 text-3xl font-medium text-balance">{day.theme}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{day.summary}</p>
        <p className="mt-5 font-semibold">
          {days} {days === 1 ? "dia seguido" : "dias seguidos"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {status.dayNumber < TOTAL_DAYS ? "Seu próximo passo abre amanhã." : "Este foi o último dia do seu plano."}
        </p>
      </Panel>
    );
  }

  const entry = entries.find((item) => item.dayNumber === status.dayNumber);
  return <DayFlow key={status.dayNumber} day={day} dayNumber={status.dayNumber} entry={entry} today={today} />;
}

interface DayFlowProps {
  day: DayContent;
  dayNumber: number;
  entry: JourneyEntry | undefined;
  today: string;
}

function DayFlow({ day, dayNumber, entry, today }: DayFlowProps) {
  const queryClient = useQueryClient();
  const save = saveEntry;
  const [done, setDone] = useState<string[]>(entry?.stepsDone ?? []);
  const [reflection, setReflection] = useState(entry?.reflection ?? "");
  const [gratitude, setGratitude] = useState(entry?.gratitude ?? "");
  const [quizAnswer, setQuizAnswer] = useState<number | null>(entry?.quizAnswer ?? null);
  const firstOpen = STEPS.find((step) => !(entry?.stepsDone ?? []).includes(step.id))?.id ?? null;
  const [open, setOpen] = useState<StepId | null>(firstOpen);

  const mutation = useMutation({
    mutationFn: (input: { stepsDone: string[]; quizAnswer: number | null }) =>
      save({ data: { dayNumber, reflection, gratitude, today, ...input } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["journey"] }),
  });

  const complete = (step: StepId, answer: number | null = quizAnswer) => {
    const stepsDone = done.includes(step) ? done : [...done, step];
    setDone(stepsDone);
    setOpen(STEPS.find((item) => !stepsDone.includes(item.id))?.id ?? null);
    mutation.mutate({ stepsDone, quizAnswer: answer });
  };

  const actionButton = (step: StepId, label: string, disabled = false) => (
    <Button
      className="mt-5 h-12 w-full rounded-full text-base"
      disabled={disabled || mutation.isPending}
      onClick={() => complete(step)}
    >
      {done.includes(step) ? "Concluído" : label}
    </Button>
  );

  const bodies: Record<StepId, React.ReactNode> = {
    oracao: (
      <>
        <p className="font-display text-lg leading-relaxed italic">{day.prayer}</p>
        {actionButton("oracao", "Orei")}
      </>
    ),
    escritura: (
      <>
        <blockquote className="border-l-2 border-gold pl-4">
          <p className="font-display text-xl leading-snug">“{day.verseText}”</p>
          <footer className="mt-2 text-sm font-semibold text-gold">{day.verseRef}</footer>
        </blockquote>
        <p className="mt-4 leading-relaxed text-muted-foreground">{day.meaning}</p>
        {actionButton("escritura", "Li e meditei")}
      </>
    ),
    acao: (
      <>
        <p className="leading-relaxed">{day.action}</p>
        {actionButton("acao", "Vou praticar hoje")}
      </>
    ),
    reflexao: (
      <>
        <label htmlFor="reflexao" className="leading-relaxed">
          {day.reflectionPrompt}
        </label>
        <Textarea
          id="reflexao"
          className="mt-3 min-h-28 bg-background text-base"
          maxLength={2000}
          value={reflection}
          onChange={(event) => setReflection(event.target.value)}
        />
        {actionButton("reflexao", "Guardar reflexão", reflection.trim() === "")}
      </>
    ),
    quiz: (
      <>
        <p className="leading-relaxed font-semibold">{day.quiz.question}</p>
        <div className="mt-3 space-y-2">
          {day.quiz.options.map((option, index) => {
            const chosen = quizAnswer === index;
            const correct = quizAnswer !== null && index === day.quiz.correct;
            return (
              <button
                key={option}
                type="button"
                disabled={quizAnswer !== null || mutation.isPending}
                onClick={() => {
                  setQuizAnswer(index);
                  complete("quiz", index);
                }}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  correct
                    ? "border-primary bg-primary text-primary-foreground"
                    : chosen
                      ? "border-gold bg-accent text-accent-foreground"
                      : "bg-background hover:bg-secondary"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
        {quizAnswer !== null ? (
          <p className="mt-4 leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">
              {quizAnswer === day.quiz.correct ? "Isso mesmo. " : "Quase. "}
            </span>
            {day.quiz.explanation}
          </p>
        ) : null}
      </>
    ),
    gratidao: (
      <>
        <label htmlFor="gratidao" className="leading-relaxed">
          {day.gratitudePrompt}
        </label>
        <Textarea
          id="gratidao"
          className="mt-3 min-h-28 bg-background text-base"
          maxLength={2000}
          value={gratitude}
          onChange={(event) => setGratitude(event.target.value)}
        />
        {actionButton("gratidao", "Agradecer", gratitude.trim() === "")}
      </>
    ),
  };

  return (
    <div className="pt-2">
      <p className="text-sm font-semibold tracking-widest text-gold uppercase">
        Dia {dayNumber} de {TOTAL_DAYS}
      </p>
      <h1 className="mt-2 text-3xl leading-tight font-medium text-balance">{day.theme}</h1>
      <div
        className="mt-5 h-2 overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-label="Passos concluídos hoje"
        aria-valuemin={0}
        aria-valuemax={STEPS.length}
        aria-valuenow={done.length}
      >
        <div
          className="h-full rounded-full bg-primary-gradient transition-all"
          style={{ width: `${(done.length / STEPS.length) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {done.length} de {STEPS.length} passos
      </p>

      {mutation.isError ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {mutation.error.message}
        </p>
      ) : null}

      <ol className="mt-6 space-y-3">
        {STEPS.map((step, index) => {
          const isDone = done.includes(step.id);
          const isOpen = open === step.id;
          return (
            <li key={step.id} className="overflow-hidden rounded-3xl border bg-card shadow-soft">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : step.id)}
                className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4 text-left"
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    isDone ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {isDone ? <Check className="size-4" aria-hidden /> : index + 1}
                </span>
                <span className="truncate font-semibold">{step.label}</span>
                <ChevronDown
                  className={`size-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>
              {isOpen ? <div className="px-5 pb-5">{bodies[step.id]}</div> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
