/**
 * Formas que devuelve https://rickandmortyapi.com/api.
 * Los literales son los valores exactos que manda la API (ojo: `unknown`
 * va en minuscula, el resto capitalizado). Para filtrar da igual, los
 * query params son case-insensitive.
 */

export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';
export type CharacterGender = 'Female' | 'Male' | 'Genderless' | 'unknown';

export interface ResourceRef {
  name: string;
  url: string;
}

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  /** Subtipo libre ('Parasite', 'Superhuman'...). Suele venir vacio. */
  type: string;
  gender: CharacterGender;
  origin: ResourceRef;
  location: ResourceRef;
  image: string;
  /** URLs de episodio, no ids: hay que extraer el id del final. */
  episode: string[];
  url: string;
  created: string;
}

export interface PageInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface Paginated<T> {
  info: PageInfo;
  results: T[];
}

/**
 * `species` es texto libre en la API y no existe endpoint que liste las
 * especies, pero el dataset es estatico (826 personajes), asi que estas son
 * todas las que aparecen de verdad.
 */
export const SPECIES_OPTIONS = [
  'Human',
  'Alien',
  'Humanoid',
  'Poopybutthole',
  'Mythological Creature',
  'Animal',
  'Robot',
  'Cronenberg',
  'Disease',
  'unknown',
] as const;

export const STATUS_OPTIONS: CharacterStatus[] = ['Alive', 'Dead', 'unknown'];

export const GENDER_OPTIONS: CharacterGender[] = ['Female', 'Male', 'Genderless', 'unknown'];

export interface Episode {
  id: number;
  name: string;
  /** Fecha de emision ya formateada por la API ('December 2, 2013'). */
  air_date: string;
  /** Codigo de temporada/episodio: 'S01E01'. */
  episode: string;
  characters: string[];
  url: string;
  created: string;
}
