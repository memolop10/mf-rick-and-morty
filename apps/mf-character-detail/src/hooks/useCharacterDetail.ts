import { useQuery } from '@tanstack/react-query';
import { fetchCharacterById, fetchEpisodesByUrls } from '@rm/shared';

export function useCharacter(characterId: number) {
  return useQuery({
    queryKey: ['character', characterId],
    queryFn: ({ signal }) => fetchCharacterById(characterId, signal),
  });
}

/**
 * Episodios del personaje. La clave es el id del personaje (no las URLs):
 * esa lista no cambia, asi que es la granularidad correcta de cache.
 *
 * Es una query aparte a proposito: si falla, el personaje se sigue viendo
 * y solo degradamos la seccion de episodios.
 */
export function useEpisodes(characterId: number, episodeUrls: string[] | undefined) {
  return useQuery({
    queryKey: ['episodes', characterId],
    queryFn: ({ signal }) => fetchEpisodesByUrls(episodeUrls ?? [], signal),
    enabled: Boolean(episodeUrls?.length),
  });
}
