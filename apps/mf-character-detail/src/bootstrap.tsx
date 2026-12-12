import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App as AntApp, ConfigProvider } from 'antd';
import CharacterDetailApp from './CharacterDetailApp';

// Solo modo standalone (npm run dev en este paquete). Lee ?id= para elegir
// el personaje; dentro del shell el id llega por props desde la ruta.
const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

const id = Number(new URLSearchParams(window.location.search).get('id') ?? 1);

createRoot(container).render(
  <StrictMode>
    <ConfigProvider>
      <AntApp>
        <div style={{ padding: 24 }}>
          <CharacterDetailApp
            characterId={id}
            onBack={() => console.info('[standalone] back requested')}
          />
        </div>
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
);
