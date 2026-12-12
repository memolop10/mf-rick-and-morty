export type { CharactersAppProps, CharacterDetailAppProps, CharactersQuery } from './contracts';
export { EMPTY_QUERY, parseCharactersQuery, serializeCharactersQuery } from './contracts';

export type {
  Character,
  CharacterGender,
  CharacterStatus,
  Episode,
  Paginated,
  PageInfo,
  ResourceRef,
} from './api/types';
export { GENDER_OPTIONS, SPECIES_OPTIONS, STATUS_OPTIONS } from './api/types';

export type { CharactersFilters } from './api/characters';
export { fetchCharacters, fetchCharacterById } from './api/characters';
export { fetchEpisodesByIds, fetchEpisodesByUrls, extractResourceId } from './api/episodes';
export { ApiError, API_BASE_URL, isNotFound } from './api/client';
