import { lazy, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  parseCharactersQuery,
  serializeCharactersQuery,
  type CharactersQuery,
} from '@rm/shared';
import RemoteBoundary from '../components/RemoteBoundary';

const CharactersApp = lazy(() => import('mfCharacters/CharactersApp'));

export default function CharactersPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // La URL es la fuente de verdad de filtros y pagina: el enlace es
  // compartible y el boton atras recorre las busquedas.
  const query = useMemo(() => parseCharactersQuery(searchParams), [searchParams]);

  const handleQueryChange = useCallback(
    (next: CharactersQuery) => {
      // replace: filtrar no deberia dejar una entrada de historial por tecla.
      setSearchParams(serializeCharactersQuery(next), { replace: true });
    },
    [setSearchParams],
  );

  return (
    <RemoteBoundary name="MF-Characters">
      <CharactersApp
        query={query}
        onQueryChange={handleQueryChange}
        onSelectCharacter={(id) => navigate(`/characters/${id}`)}
      />
    </RemoteBoundary>
  );
}
