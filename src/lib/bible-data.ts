export type StudyNote = { v: number; t: string; p: string[] };

/** Arquivos estáticos em public/dados (gerados por scripts/gerar_dados.py). */
export async function loadBookData<T>(kind: "biblia" | "notas", book: string): Promise<T> {
  const response = await fetch(`/dados/${kind}/${book}.json`);
  if (!response.ok) throw new Error("Não foi possível carregar o livro.");
  return response.json() as Promise<T>;
}
