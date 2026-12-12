import {
  GENDER_OPTIONS,
  STATUS_OPTIONS,
  type CharacterGender,
  type CharacterStatus,
} from './api/types';

/**
 * Contrato de props entre el shell (host) y cada remote.
 * El shell es dueño del routing; los remotes solo reciben datos y callbacks,
 * asi que siguen desacoplados del router y pueden correr standalone.
 */

/** Filtros + pagina: el estado completo del listado, serializable a la URL. */
export interface CharactersQuery {
  name?: string;
  status?: CharacterStatus;
  species?: string;
  gender?: CharacterGender;
  page: number;
}

export const EMPTY_QUERY: CharactersQuery = { page: 1 };

export interface CharactersAppProps {
  /** Estado actual del listado. El shell lo lee de la URL. */
  query: CharactersQuery;
  /** El remote emite el estado completo ya normalizado (incluido el reset de pagina). */
  onQueryChange: (next: CharactersQuery) => void;
  /** Se llama cuando el usuario abre el detalle de un personaje. */
  onSelectCharacter?: (id: number) => void;
}

export interface CharacterDetailAppProps {
  characterId: number;
  /** Se llama cuando el usuario quiere volver al listado. */
  onBack?: () => void;
}

const asOption = <T extends string>(options: readonly T[], value: string | null): T | undefined =>
  options.find((option) => option.toLowerCase() === value?.toLowerCase());

/**
 * Lee la query desde la URL de forma defensiva: la URL la puede escribir
 * cualquiera, asi que un `?page=abc` o un `?status=zombie` se descartan
 * en vez de llegar como basura a la API.
 */
export function parseCharactersQuery(params: URLSearchParams): CharactersQuery {
  const page = Number.parseInt(params.get('page') ?? '', 10);
  const name = params.get('name')?.trim();
  const species = params.get('species')?.trim();
  const status = asOption<CharacterStatus>(STATUS_OPTIONS, params.get('status'));
  const gender = asOption<CharacterGender>(GENDER_OPTIONS, params.get('gender'));

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    ...(name ? { name } : {}),
    ...(species ? { species } : {}),
    ...(status ? { status } : {}),
    ...(gender ? { gender } : {}),
  };
}

/** Lo inverso: solo escribe lo que tiene valor, para no ensuciar la URL. */
export function serializeCharactersQuery(query: CharactersQuery): Record<string, string> {
  const params: Record<string, string> = {};

  if (query.name) params.name = query.name;
  if (query.status) params.status = query.status;
  if (query.species) params.species = query.species;
  if (query.gender) params.gender = query.gender;
  if (query.page > 1) params.page = String(query.page);

  return params;
}
