import { isDayComplete, todayStatus } from "@/lib/journey";
import { supabase } from "@/lib/supabase";

export interface JourneyEntry {
  dayNumber: number;
  stepsDone: string[];
  reflection: string;
  gratitude: string;
  quizAnswer: number | null;
  completedOn: string | null;
}

export async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Entre na sua conta para continuar.");
  return data.session.user.id;
}

export async function getJourney(): Promise<{ areas: string[] | null; entries: JourneyEntry[] }> {
  const userId = await currentUserId();
  const [journey, entries] = await Promise.all([
    supabase.from("journeys").select("focus_areas").eq("user_id", userId).maybeSingle(),
    supabase
      .from("day_entries")
      .select("day_number, steps_done, reflection, gratitude, quiz_answer, completed_on")
      .eq("user_id", userId)
      .order("day_number"),
  ]);
  if (journey.error || entries.error) throw new Error("Não foi possível carregar a sua jornada.");
  return {
    areas: journey.data ? journey.data.focus_areas : null,
    entries: entries.data.map((row) => ({
      dayNumber: row.day_number,
      stepsDone: row.steps_done,
      reflection: row.reflection,
      gratitude: row.gratitude,
      quizAnswer: row.quiz_answer,
      completedOn: row.completed_on,
    })),
  };
}

export async function saveAreas({ data }: { data: { areas: string[] } }) {
  const userId = await currentUserId();
  const { error } = await supabase
    .from("journeys")
    .upsert({ user_id: userId, focus_areas: data.areas, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw new Error("Não foi possível salvar o seu plano.");
}

export async function saveEntry({ data }: {
  data: { dayNumber: number; stepsDone: string[]; reflection: string; gratitude: string; quizAnswer: number | null; today: string };
}) {
  const userId = await currentUserId();
  const { entries } = await getJourney();
  const status = todayStatus(entries, data.today);
  if (status.kind !== "open" || status.dayNumber !== data.dayNumber) throw new Error("Este dia não está aberto agora.");
  const stepsDone = [...new Set(data.stepsDone)];
  const { error } = await supabase.from("day_entries").upsert(
    {
      user_id: userId,
      day_number: data.dayNumber,
      steps_done: stepsDone,
      reflection: data.reflection,
      gratitude: data.gratitude,
      quiz_answer: data.quizAnswer,
      completed_on: isDayComplete(stepsDone) ? data.today : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,day_number" },
  );
  if (error) throw new Error("Não foi possível salvar o seu progresso.");
}
