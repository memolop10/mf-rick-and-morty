import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App as AntApp, ConfigProvider } from 'antd';
import { EMPTY_QUERY, type CharactersQuery } from '@rm/shared';
import CharactersApp from './CharactersApp';

// Solo modo standalone (npm run dev en este paquete). Dentro del shell se
// carga unicamente CharactersApp, y es el shell quien aporta tema y routing.
const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

function StandaloneHost() {
  // El shell guarda esta query en la URL; aqui basta con estado local.
  const [query, setQuery] = useState<CharactersQuery>(EMPTY_QUERY);

  return (
    <CharactersApp
      query={query}
      onQueryChange={setQuery}
      onSelectCharacter={(id) => console.info('[standalone] selected character', id)}
    />
  );
}

createRoot(container).render(
  <StrictMode>
    <ConfigProvider>
      <AntApp>
        <div style={{ padding: 24 }}>
          <StandaloneHost />
        </div>
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
);
