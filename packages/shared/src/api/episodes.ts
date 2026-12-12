import { apiRequest } from './client';
import type { Episode } from './types';

/** '.../api/episode/12' -> 12. Devuelve null si la URL no termina en un id. */
export function extractResourceId(url: string): number | null {
  const id = Number.parseInt(url.split('/').pop() ?? '', 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Episodios en lote. El endpoint acepta varios ids separados por coma, asi
 * que los 51 episodios de Rick son UNA peticion, no 51.
 *
 * Ojo: con un solo id la API devuelve un objeto en vez de un array. Un
 * personaje que aparezca en un unico episodio romperia el render si no se
 * normaliza aqui.
 */
export async function fetchEpisodesByIds(
  ids: number[],
  signal?: AbortSignal,
): Promise<Episode[]> {
  if (ids.length === 0) return [];

  const payload = await apiRequest<Episode | Episode[]>(`/episode/${ids.join(',')}`, signal);
  return Array.isArray(payload) ? payload : [payload];
}

/** Atajo para el caso real: el personaje trae URLs, no ids. */
export function fetchEpisodesByUrls(urls: string[], signal?: AbortSignal): Promise<Episode[]> {
  const ids = urls.map(extractResourceId).filter((id): id is number => id !== null);
  return fetchEpisodesByIds(ids, signal);
}
