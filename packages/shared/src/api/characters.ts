import { apiRequest, buildQueryString, isNotFound } from './client';
import type { Character, Paginated } from './types';

export interface CharactersFilters {
  name?: string;
  status?: string;
  species?: string;
  gender?: string;
}

const EMPTY_PAGE: Paginated<Character> = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

/**
 * Lista paginada de personajes. El filtrado lo hace el servidor via query params.
 *
 * Cuando ningun personaje coincide, la API responde 404 con
 * `{"error":"There is nothing here"}`. Eso no es un fallo, es un resultado
 * vacio, asi que lo traducimos aqui y la UI solo tiene que mirar `results`.
 */
export async function fetchCharacters(
  filters: CharactersFilters & { page?: number } = {},
  signal?: AbortSignal,
): Promise<Paginated<Character>> {
  const { page, ...rest } = filters;
  const queryString = buildQueryString({ ...rest, page });

  try {
    return await apiRequest<Paginated<Character>>(`/character${queryString}`, signal);
  } catch (error) {
    if (isNotFound(error)) return EMPTY_PAGE;
    throw error;
  }
}

/** Un personaje por id. Aqui el 404 si es un error: el id no existe. */
export function fetchCharacterById(id: number, signal?: AbortSignal): Promise<Character> {
  return apiRequest<Character>(`/character/${id}`, signal);
}
