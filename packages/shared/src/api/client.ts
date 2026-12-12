export const API_BASE_URL = 'https://rickandmortyapi.com/api';

/** Error de transporte o respuesta no OK, con el status para poder discriminar. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Un 404 de esta API significa "la busqueda no tuvo coincidencias", no un fallo. */
export const isNotFound = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 404;

type QueryValue = string | number | undefined | null;

/**
 * Arma el query string descartando valores vacios: la API trata
 * `?status=` como filtro invalido y responde 404.
 */
export function buildQueryString(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const normalized = String(value).trim();
    if (normalized === '') continue;
    search.set(key, normalized);
  }

  const queryString = search.toString();
  return queryString ? `?${queryString}` : '';
}

export async function apiRequest<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, { signal });
  } catch (cause) {
    // AbortError se propaga tal cual: no es un fallo, es una peticion cancelada
    // y react-query necesita reconocerla para no pintarla como error.
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError('No se pudo conectar con la API de Rick and Morty', 0);
  }

  if (!response.ok) {
    throw new ApiError(`La API respondio ${response.status}`, response.status);
  }

  return (await response.json()) as T;
}
