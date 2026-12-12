import { useEffect, useRef, useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Button, Empty, Pagination, Result, Spin, theme } from 'antd';
import type { CharactersAppProps, CharactersQuery } from '@rm/shared';
import { queryClient } from './queryClient';
import { useCharacters } from './hooks/useCharacters';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import FiltersBar from './components/FiltersBar';
import CharactersGrid from './components/CharactersGrid';

/** La API sirve 20 por pagina y no acepta cambiarlo. */
const PAGE_SIZE = 20;

function CharactersView({ query, onQueryChange, onSelectCharacter }: CharactersAppProps) {
  const { token } = theme.useToken();
  const [nameInput, setNameInput] = useState(query.name ?? '');
  const debouncedName = useDebouncedValue(nameInput);

  // Ultimo nombre que emitimos nosotros, para distinguir el eco de nuestro
  // propio cambio de un cambio externo (boton atras, enlace compartido).
  const emittedName = useRef(query.name ?? '');

  useEffect(() => {
    const next = debouncedName.trim();
    if (next === (query.name ?? '')) return;
    emittedName.current = next;
    // Cambiar el filtro siempre vuelve a la pagina 1: la 7 puede no existir
    // con el nuevo resultado.
    onQueryChange({ ...query, name: next || undefined, page: 1 });
  }, [debouncedName, query, onQueryChange]);

  useEffect(() => {
    const external = query.name ?? '';
    if (external === emittedName.current) return;
    emittedName.current = external;
    setNameInput(external);
  }, [query.name]);

  const { data, isPending, isError, error, isPlaceholderData, refetch } = useCharacters(query);

  const applyFilter = (patch: Partial<CharactersQuery>) => {
    onQueryChange({ ...query, ...patch, page: 1 });
  };

  const clearFilters = () => {
    setNameInput('');
    emittedName.current = '';
    onQueryChange({ page: 1 });
  };

  const goToPage = (page: number) => {
    onQueryChange({ ...query, page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fallo real de red o 5xx. El "sin coincidencias" no entra aqui: la capa
  // de API traduce el 404 de la API a una lista vacia.
  if (isError) {
    return (
      <Result
        status="error"
        title="No pudimos traer los personajes"
        subTitle={error instanceof Error ? error.message : undefined}
        extra={
          <Button type="primary" onClick={() => refetch()}>
            Reintentar
          </Button>
        }
      />
    );
  }

  const characters = data?.results ?? [];
  const total = data?.info.count ?? 0;

  return (
    <>
      <FiltersBar
        nameInput={nameInput}
        onNameInputChange={setNameInput}
        query={query}
        onChange={applyFilter}
        onClear={clearFilters}
        total={isPending ? undefined : total}
      />

      {!isPending && characters.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Ningún personaje coincide con esos filtros."
          style={{ padding: token.paddingXL }}
        >
          <Button onClick={clearFilters}>Limpiar filtros</Button>
        </Empty>
      ) : (
        <Spin spinning={isPlaceholderData}>
          {/* Mientras llega la pagina nueva seguimos viendo la anterior
              atenuada, en vez de un grid vacio. */}
          <div style={{ opacity: isPlaceholderData ? 0.55 : 1, transition: 'opacity 0.2s' }}>
            <CharactersGrid
              characters={characters}
              loading={isPending}
              onSelect={onSelectCharacter}
            />
          </div>
        </Spin>
      )}

      {total > PAGE_SIZE && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: token.marginLG }}>
          <Pagination
            current={query.page}
            total={total}
            pageSize={PAGE_SIZE}
            showSizeChanger={false}
            onChange={goToPage}
          />
        </div>
      )}
    </>
  );
}

export default function CharactersApp(props: CharactersAppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <CharactersView {...props} />
    </QueryClientProvider>
  );
}
