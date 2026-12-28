export type StudyNote = { v: number; t: string; p: string[] };

/** Arquivos estáticos em public/dados (gerados por scripts/gerar_dados.py). */
export async function loadBookData<T>(kind: "biblia" | "notas", book: string): Promise<T> {
  const response = await fetch(`/dados/${kind}/${book}.json`);
  if (!response.ok) throw new Error("Não foi possível carregar o livro.");
  return response.json() as Promise<T>;
}

export type Guide = {
  capitulos: { contexto: string; explicacao: string }[];
  /** "capítulo:versículo" -> trecho(s) de fala de Jesus. */
  jesus: Record<string, string | string[]>;
};

/** Livros com explicação em áudio e palavras de Jesus marcadas (piloto). */
export const GUIDED_BOOKS = ["JHN"];

export async function loadGuide(book: string): Promise<Guide> {
  const response = await fetch(`/dados/guias/${book}.json`);
  if (!response.ok) throw new Error("Não foi possível carregar a explicação.");
  return response.json() as Promise<Guide>;
}
