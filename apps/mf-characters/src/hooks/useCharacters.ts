import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchCharacters, type CharactersQuery } from '@rm/shared';

/**
 * Listado de personajes para la query actual.
 *
 * `keepPreviousData` deja el grid anterior en pantalla mientras llega la
 * pagina nueva, en vez de vaciarlo: al paginar o filtrar no hay parpadeo
 * ni salto de scroll.
 */
export function useCharacters(query: CharactersQuery) {
  return useQuery({
    queryKey: ['characters', query],
    queryFn: ({ signal }) => fetchCharacters(query, signal),
    placeholderData: keepPreviousData,
  });
}
