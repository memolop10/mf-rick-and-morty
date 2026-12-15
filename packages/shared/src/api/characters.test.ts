import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacters } from './characters';
import { ApiError } from './client';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

const onePage = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [{ id: 1, name: 'Rick Sanchez' }],
};

const stubFetch = (impl: () => Promise<Response>) => {
  const mock = vi.fn<typeof fetch>(impl);
  vi.stubGlobal('fetch', mock);
  return mock;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCharacters', () => {
  it('descarta los filtros vacios al armar el query string', async () => {
    const fetchMock = stubFetch(async () => jsonResponse(onePage));

    await fetchCharacters({ name: '  rick  ', status: '', species: undefined, page: 2 });

    // `?status=` no es "sin filtro" para esta API: responde 404.
    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?name=rick&page=2',
      { signal: undefined },
    );
  });

  it('no manda query string cuando no hay filtros', async () => {
    const fetchMock = stubFetch(async () => jsonResponse(onePage));

    await fetchCharacters();

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character', {
      signal: undefined,
    });
  });

  it('traduce el 404 de "sin coincidencias" en una pagina vacia', async () => {
    stubFetch(async () => jsonResponse({ error: 'There is nothing here' }, 404));

    const page = await fetchCharacters({ name: 'zzzzz' });

    expect(page.results).toEqual([]);
    expect(page.info.count).toBe(0);
  });

  it('propaga un 500 como ApiError, no como lista vacia', async () => {
    stubFetch(async () => jsonResponse({}, 500));

    await expect(fetchCharacters()).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
    });
  });

  it('convierte un fallo de red en un ApiError con status 0', async () => {
    stubFetch(async () => {
      throw new TypeError('Failed to fetch');
    });

    const error = await fetchCharacters().catch((cause: unknown) => cause);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(0);
  });

  it('deja pasar el AbortError para que react-query no lo pinte como fallo', async () => {
    stubFetch(async () => {
      throw new DOMException('Aborted', 'AbortError');
    });

    await expect(fetchCharacters()).rejects.toMatchObject({ name: 'AbortError' });
  });
});
