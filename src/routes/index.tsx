import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Footprints, HandHeart, HelpCircle, PenLine, Sparkles, Sunrise } from "lucide-react";

import { AuthButtons } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth";

const description =
  "Em vez de mais conteúdo para consumir, um caminho para viver a Bíblia: oração, Escritura, uma pequena ação, reflexão e gratidão. Um dia de cada vez.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Caminho Diário — Um versículo. Uma ação. Um dia de cada vez." },
      { name: "description", content: description },
      { property: "og:title", content: "Caminho Diário — Um versículo. Uma ação. Um dia de cada vez." },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const reasons = [
  {
    title: "Viva a Palavra, não apenas a leia",
    text: "Ações diárias para praticar paciência, gratidão, perdão e fidelidade na vida real — um pequeno passo por vez.",
  },
  {
    title: "Experimente a Escritura com clareza",
    text: "Cada versículo vem com um significado prático para a sua fase de vida. Quando faz sentido, ele transforma.",
  },
  {
    title: "Crie hábitos que trazem paz",
    text: "Seu plano transforma o que você aprende em um ritmo diário simples. Crescimento consistente, sem pressão.",
  },
];

const path = [
  { icon: Sunrise, title: "Oração da manhã", text: "Para começar o dia na presença de Deus." },
  { icon: BookOpen, title: "Escritura do dia", text: "Com um significado claro para os seus desafios reais." },
  { icon: Footprints, title: "Uma pequena ação", text: "Para transformar o versículo em hábito." },
  { icon: PenLine, title: "Reflexão", text: "Um momento breve para se reconectar com o amor de Deus." },
  { icon: HelpCircle, title: "Quiz do dia", text: "Para aprofundar o seu entendimento." },
  { icon: HandHeart, title: "Gratidão e progresso", text: "Celebre o crescimento, sem culpa." },
];

const audience = [
  "Quem busca uma rotina espiritual diária mais sólida",
  "Quem está retornando à fé após cansaço ou afastamento",
  "Quem anseia por paz, clareza e conexão mais profunda com Deus",
  "Quem deseja que a Escritura molde seus hábitos, não só seu conhecimento",
];

function Cta() {
  const session = useSession();
  if (session) {
    return (
      <Button asChild className="h-13 w-full rounded-full bg-primary-gradient text-base font-semibold shadow-soft">
        <Link to="/hoje">Continuar minha jornada</Link>
      </Button>
    );
  }
  return <AuthButtons />;
}

function Index() {
  return (
    <div className="min-h-screen bg-dawn">
      <div className="mx-auto max-w-xl px-6 pb-16">
        <header className="flex items-center gap-2 py-6">
          <Sparkles className="size-5 text-gold" aria-hidden />
          <span className="font-display text-xl font-medium">Caminho Diário</span>
        </header>

        <section className="pt-8 pb-12">
          <p className="text-sm font-semibold tracking-widest text-gold uppercase">Caminhe conosco</p>
          <h1 className="mt-4 text-[2.6rem] leading-[1.08] font-medium text-balance sm:text-5xl">
            Um versículo.
            <br />
            Uma ação.
            <br />
            <span className="text-primary italic">Um dia de cada vez.</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Não é mais conteúdo para acumular. É um caminho guiado, passo a passo, para viver a Bíblia
            com pequenas ações simples — um momento de calma de cada vez.
          </p>
          <div className="mt-8">
            <Cta />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-medium">Por que este caminho?</h2>
          {reasons.map((reason, index) => (
            <article key={reason.title} className="rounded-3xl border bg-card p-6 shadow-soft">
              <span className="font-display text-3xl text-gold">{index + 1}</span>
              <h3 className="mt-2 text-xl font-medium">{reason.title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{reason.text}</p>
            </article>
          ))}
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-medium">Seu caminho diário</h2>
          <ol className="mt-6 space-y-5 border-l border-gold/40 pl-6">
            {path.map((item) => (
              <li key={item.title} className="relative">
                <span className="absolute top-0 -left-[2.35rem] flex size-8 items-center justify-center rounded-full bg-secondary text-primary">
                  <item.icon className="size-4" aria-hidden />
                </span>
                <h3 className="font-sans text-base font-bold">{item.title}</h3>
                <p className="text-muted-foreground">{item.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 rounded-3xl bg-secondary p-6">
          <h2 className="text-2xl font-medium">Para quem é</h2>
          <ul className="mt-4 space-y-3">
            {audience.map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14 text-center">
          <h2 className="text-3xl font-medium text-balance">
            Não importa de onde você esteja começando.
          </h2>
          <p className="mx-auto mt-3 max-w-sm leading-relaxed text-muted-foreground">
            Afastamento, esgotamento, curiosidade ou uma fé madura — vamos crescer juntos, passo a
            passo.
          </p>
          <div className="mt-8">
            <Cta />
          </div>
        </section>
      </div>
    </div>
  );
}
