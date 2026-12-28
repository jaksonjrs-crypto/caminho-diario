// Conteúdo e regras da jornada. Sem dependências de servidor: usado no navegador e no servidor.

export const AREAS = [
  { id: "casamento", label: "Casamento" },
  { id: "proposito", label: "Propósito" },
  { id: "trabalho", label: "Trabalho" },
  { id: "parentalidade", label: "Filhos e família" },
  { id: "cura", label: "Cura e descanso" },
  { id: "relacionamentos", label: "Relacionamentos" },
] as const;

export type AreaId = (typeof AREAS)[number]["id"];

export const STEPS = [
  { id: "oracao", label: "Oração da manhã" },
  { id: "escritura", label: "Escritura do dia" },
  { id: "acao", label: "Uma pequena ação" },
  { id: "reflexao", label: "Reflexão" },
  { id: "quiz", label: "Quiz do dia" },
  { id: "gratidao", label: "Gratidão" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

export interface DayContent {
  id: string;
  theme: string;
  areas: AreaId[];
  prayer: string;
  verseRef: string;
  verseText: string;
  meaning: string;
  action: string;
  reflectionPrompt: string;
  quiz: { question: string; options: [string, string, string]; correct: number; explanation: string };
  gratitudePrompt: string;
  summary: string;
}

export const DAYS: DayContent[] = [
  {
    id: "paz",
    theme: "Paz em meio à ansiedade",
    areas: ["cura", "trabalho"],
    prayer:
      "Senhor, antes que o dia comece a correr, eu paro diante de Ti. Entrego o que me preocupa e recebo a Tua paz. Guarda o meu coração hoje. Amém.",
    verseRef: "Filipenses 4:6",
    verseText:
      "Não andeis ansiosos por coisa alguma; antes, em tudo, sejam os vossos pedidos conhecidos diante de Deus pela oração e súplica com ações de graças.",
    meaning:
      "A ansiedade não some por força de vontade. Paulo propõe uma troca: cada preocupação vira um pedido, e cada pedido vem acompanhado de gratidão. Você não precisa carregar o dia sozinho.",
    action:
      "Escolha a preocupação que mais pesa hoje. Diga-a em voz alta para Deus em uma frase e depois respire fundo três vezes antes de seguir.",
    reflectionPrompt: "O que você tem tentado resolver sozinho(a) e pode entregar a Deus hoje?",
    quiz: {
      question: "Segundo o versículo, o que deve acompanhar os nossos pedidos a Deus?",
      options: ["Ações de graças", "Promessas de mudança", "Longos jejuns"],
      correct: 0,
      explanation: "Os pedidos são apresentados “com ações de graças”: a gratidão caminha junto com a súplica.",
    },
    gratitudePrompt: "Cite uma coisa simples de hoje que lhe trouxe um pouco de calma.",
    summary: "Você trocou uma preocupação por uma oração e deu espaço para a paz de Deus.",
  },
  {
    id: "gratidao",
    theme: "Um coração grato",
    areas: ["proposito", "casamento"],
    prayer:
      "Pai, abre os meus olhos para o bem que já recebi. Que eu não espere um dia perfeito para Te agradecer. Amém.",
    verseRef: "1 Tessalonicenses 5:18",
    verseText: "Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco.",
    meaning:
      "O texto não pede gratidão por tudo, mas em tudo. Mesmo num dia difícil há algo a reconhecer. A gratidão muda o foco: do que falta para o que foi dado.",
    action: "Agradeça em voz alta a uma pessoa por algo específico que ela fez por você.",
    reflectionPrompt: "Em que situação recente foi difícil agradecer? O que havia de bom ali, mesmo assim?",
    quiz: {
      question: "O versículo nos chama a dar graças…",
      options: ["Somente nos dias bons", "Em tudo", "Depois que os problemas passarem"],
      correct: 1,
      explanation: "“Em tudo dai graças”: a gratidão não depende das circunstâncias.",
    },
    gratitudePrompt: "Escreva três coisas pelas quais você é grato(a) hoje.",
    summary: "Você praticou a gratidão com palavras e reconheceu o bem no meio do dia comum.",
  },
  {
    id: "perdao",
    theme: "Perdoar como fomos perdoados",
    areas: ["casamento", "relacionamentos"],
    prayer:
      "Senhor, Tu me perdoaste primeiro. Amolece o meu coração onde ele ficou duro e ensina-me a soltar o que guardei. Amém.",
    verseRef: "Efésios 4:32",
    verseText:
      "Antes, sede uns para com os outros benignos, misericordiosos, perdoando-vos uns aos outros, como também Deus vos perdoou em Cristo.",
    meaning:
      "O perdão não diz que a ferida foi pequena. Ele decide não cobrar mais a dívida, porque também recebemos graça. É um passo, às vezes repetido muitas vezes.",
    action:
      "Pense em alguém que o(a) magoou. Ore pelo bem dessa pessoa por um minuto, mesmo que ainda doa.",
    reflectionPrompt: "Que mágoa você ainda carrega? Qual seria um primeiro passo pequeno para soltá-la?",
    quiz: {
      question: "Qual é o modelo de perdão apresentado no versículo?",
      options: ["Perdoar quando o outro pedir", "Perdoar como Deus nos perdoou em Cristo", "Perdoar e esquecer de imediato"],
      correct: 1,
      explanation: "Perdoamos “como também Deus vos perdoou em Cristo”: a graça recebida é a medida.",
    },
    gratitudePrompt: "Lembre de uma vez em que alguém o(a) perdoou. Como isso o(a) alcançou?",
    summary: "Você deu um passo de perdão e orou por quem o(a) feriu.",
  },
  {
    id: "paciencia",
    theme: "Paciência para ouvir",
    areas: ["parentalidade", "relacionamentos", "casamento"],
    prayer:
      "Deus, desacelera o meu coração. Dá-me ouvidos atentos e palavras mansas para as pessoas que eu amo. Amém.",
    verseRef: "Tiago 1:19",
    verseText: "Todo homem seja pronto para ouvir, tardio para falar, tardio para se irar.",
    meaning:
      "A ordem importa: primeiro ouvir, depois falar, e a ira por último. A paciência começa quando damos ao outro o tempo de terminar a frase.",
    action:
      "Na próxima conversa de hoje, ouça até o fim sem interromper e repita com suas palavras o que entendeu antes de responder.",
    reflectionPrompt: "Com quem você costuma perder a paciência? O que essa pessoa talvez esteja tentando dizer?",
    quiz: {
      question: "Segundo Tiago, para o que devemos estar prontos?",
      options: ["Para responder", "Para ouvir", "Para corrigir"],
      correct: 1,
      explanation: "“Pronto para ouvir, tardio para falar, tardio para se irar.”",
    },
    gratitudePrompt: "Quem teve paciência com você recentemente? Agradeça por essa pessoa.",
    summary: "Você escolheu ouvir primeiro e responder com calma.",
  },
  {
    id: "proposito",
    theme: "Trabalho com propósito",
    areas: ["trabalho", "proposito"],
    prayer:
      "Senhor, o meu trabalho de hoje é Teu. Que eu sirva com alegria, mesmo nas tarefas que ninguém vê. Amém.",
    verseRef: "Colossenses 3:23",
    verseText: "E tudo quanto fizerdes, fazei-o de todo o coração, como ao Senhor e não aos homens.",
    meaning:
      "O valor do que você faz não depende de aplauso. Quando o trabalho é oferecido a Deus, até a tarefa mais simples ganha sentido.",
    action: "Escolha uma tarefa que você costuma adiar e faça-a hoje com capricho, como uma oferta a Deus.",
    reflectionPrompt: "Em que parte do seu dia você tem trabalhado só para agradar aos outros?",
    quiz: {
      question: "Para quem o versículo diz que devemos fazer todas as coisas?",
      options: ["Para o Senhor", "Para os nossos chefes", "Para nós mesmos"],
      correct: 0,
      explanation: "“Como ao Senhor e não aos homens”: Ele é quem recebe o nosso trabalho.",
    },
    gratitudePrompt: "Agradeça por uma capacidade ou oportunidade de trabalho que você tem hoje.",
    summary: "Você ofereceu a Deus uma tarefa comum e a fez de todo o coração.",
  },
  {
    id: "descanso",
    theme: "Descanso para a alma",
    areas: ["cura"],
    prayer:
      "Jesus, eu venho como estou: cansado(a) e precisando de Ti. Recebe o meu peso e dá-me o Teu descanso. Amém.",
    verseRef: "Mateus 11:28",
    verseText: "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.",
    meaning:
      "Jesus não pede que você se arrume antes de vir. O convite é para os cansados. Descansar nEle é reconhecer o limite e aceitar ajuda.",
    action: "Separe dez minutos hoje sem telas e sem tarefas. Apenas fique em silêncio na presença de Deus.",
    reflectionPrompt: "O que mais tem cansado você por dentro? Como seria entregar isso a Jesus?",
    quiz: {
      question: "A quem Jesus dirige este convite?",
      options: ["Aos que já estão fortes", "Aos cansados e oprimidos", "Somente aos seus discípulos"],
      correct: 1,
      explanation: "“Vinde a mim, todos os que estais cansados e oprimidos.”",
    },
    gratitudePrompt: "Agradeça por um momento de descanso que você teve nesta semana.",
    summary: "Você parou, ficou em silêncio e levou o seu cansaço a Jesus.",
  },
  {
    id: "amor",
    theme: "Amor que permanece",
    areas: ["casamento", "relacionamentos", "parentalidade"],
    prayer:
      "Pai, o Teu amor por mim é paciente e fiel. Ensina-me a amar assim as pessoas que colocaste ao meu lado. Amém.",
    verseRef: "1 Coríntios 13:4",
    verseText:
      "O amor é sofredor, é benigno; o amor não é invejoso; o amor não trata com leviandade, não se ensoberbece.",
    meaning:
      "Aqui o amor é descrito pelo que faz, não pelo que sente. Ele suporta, é bondoso e não se coloca acima do outro. É uma prática diária.",
    action: "Faça hoje um gesto de bondade por alguém próximo sem esperar nada em troca e sem contar a ninguém.",
    reflectionPrompt: "Qual destas marcas do amor é mais difícil para você hoje? Por quê?",
    quiz: {
      question: "Qual destas características o versículo atribui ao amor?",
      options: ["É invejoso", "É benigno", "Se ensoberbece"],
      correct: 1,
      explanation: "“O amor é sofredor, é benigno”: paciente e bondoso.",
    },
    gratitudePrompt: "Agradeça por uma pessoa que o(a) ama com fidelidade.",
    summary: "Você transformou o amor em um gesto concreto de bondade.",
  },
];

export const TOTAL_DAYS = DAYS.length;

/** O plano põe primeiro os dias ligados às áreas escolhidas e depois os demais. */
export function planFor(areas: readonly string[]): DayContent[] {
  const first = DAYS.filter((day) => day.areas.some((area) => areas.includes(area)));
  const rest = DAYS.filter((day) => !first.includes(day));
  return [...first, ...rest];
}

export function isDayComplete(stepsDone: readonly string[]): boolean {
  return STEPS.every((step) => stepsDone.includes(step.id));
}

export interface EntryProgress {
  dayNumber: number;
  completedOn: string | null;
}

export type TodayStatus =
  | { kind: "open"; dayNumber: number }
  | { kind: "rest"; dayNumber: number }
  | { kind: "finished" };

/**
 * Um dia de cada vez: depois de concluir um dia, o próximo só abre no dia seguinte.
 * `today` é a data local no formato AAAA-MM-DD.
 */
export function todayStatus(entries: readonly EntryProgress[], today: string): TodayStatus {
  const completed = entries.filter((entry) => entry.completedOn !== null);
  const doneToday = completed.find((entry) => entry.completedOn === today);
  if (doneToday) return { kind: "rest", dayNumber: doneToday.dayNumber };
  const next = completed.reduce((max, entry) => Math.max(max, entry.dayNumber), 0) + 1;
  if (next > TOTAL_DAYS) return { kind: "finished" };
  return { kind: "open", dayNumber: next };
}

function previousDate(date: string): string {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10);
}

/** Dias seguidos concluídos, contando até hoje (ou até ontem, se hoje ainda não foi concluído). */
export function streak(entries: readonly EntryProgress[], today: string): number {
  const dates = new Set(entries.map((entry) => entry.completedOn).filter((d) => d !== null));
  let cursor = dates.has(today) ? today : previousDate(today);
  let count = 0;
  while (dates.has(cursor)) {
    count += 1;
    cursor = previousDate(cursor);
  }
  return count;
}

export function localToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
