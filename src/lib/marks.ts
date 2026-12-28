import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase";

export type VerseMark = { book: string; chapter: number; verse: number; favorite: boolean; note: string };

export function useVerseMarks() {
  return useQuery({
    queryKey: ["verse-marks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("verse_marks")
        .select("book, chapter, verse, favorite, note")
        .order("updated_at", { ascending: false });
      if (error) throw new Error("Não foi possível carregar seus versículos salvos.");
      return data as VerseMark[];
    },
  });
}

export function useSaveMark() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (mark: VerseMark) => {
      const key = { book: mark.book, chapter: mark.chapter, verse: mark.verse };
      const { error } =
        !mark.favorite && !mark.note
          ? await supabase.from("verse_marks").delete().match(key)
          : await supabase
              .from("verse_marks")
              .upsert({ ...mark, updated_at: new Date().toISOString() }, { onConflict: "user_id,book,chapter,verse" });
      if (error) throw new Error("Não foi possível salvar. Tente de novo.");
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["verse-marks"] }),
  });
}
