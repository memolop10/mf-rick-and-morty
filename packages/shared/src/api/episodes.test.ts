import { afterEach, describe, expect, it, vi } from 'vitest';
import { extractResourceId, fetchEpisodesByUrls } from './episodes';

const jsonResponse = (body: unknown) => new Response(JSON.stringify(body));

const episode = (id: number) => ({ id, name: `Episodio ${id}`, episode: `S01E0${id}` });

const stubFetch = (body: unknown) => {
  const mock = vi.fn<typeof fetch>(async () => jsonResponse(body));
  vi.stubGlobal('fetch', mock);
  return mock;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('extractResourceId', () => {
  it('saca el id del final de la URL', () => {
    expect(extractResourceId('https://rickandmortyapi.com/api/episode/12')).toBe(12);
  });

  it('devuelve null cuando la URL no termina en un id', () => {
    expect(extractResourceId('https://rickandmortyapi.com/api/episode/')).toBeNull();
    expect(extractResourceId('')).toBeNull();
  });
});

describe('fetchEpisodesByUrls', () => {
  it('pide todos los episodios en una sola peticion', async () => {
    const fetchMock = stubFetch([episode(1), episode(2), episode(3)]);

    const episodes = await fetchEpisodesByUrls([
      'https://rickandmortyapi.com/api/episode/1',
      'https://rickandmortyapi.com/api/episode/2',
      'https://rickandmortyapi.com/api/episode/3',
    ]);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/episode/1,2,3', {
      signal: undefined,
    });
    expect(episodes).toHaveLength(3);
  });

  it('normaliza a array cuando el personaje sale en un unico episodio', async () => {
    // Con un solo id la API devuelve un objeto, no un array de uno.
    stubFetch(episode(7));

    const episodes = await fetchEpisodesByUrls(['https://rickandmortyapi.com/api/episode/7']);

    expect(episodes).toHaveLength(1);
    expect(episodes[0]?.id).toBe(7);
  });

  it('no llama a la API si no hay URLs validas', async () => {
    const fetchMock = stubFetch([]);

    expect(await fetchEpisodesByUrls([])).toEqual([]);
    expect(await fetchEpisodesByUrls(['https://rickandmortyapi.com/api/episode/'])).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
