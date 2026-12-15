import { lazy } from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RemoteBoundary from './RemoteBoundary';

/** React escupe el error del boundary por consola aunque lo capturemos. */
const silenceReactErrorLog = () => vi.spyOn(console, 'error').mockImplementation(() => {});

afterEach(() => {
  vi.restoreAllMocks();
});

function Boom(): React.ReactElement {
  throw new Error('remoteEntry.js 404');
}

describe('RemoteBoundary', () => {
  it('pinta el remote cuando carga bien', () => {
    render(
      <RemoteBoundary name="Personajes">
        <p>Listado de personajes</p>
      </RemoteBoundary>,
    );

    expect(screen.getByText('Listado de personajes')).toBeInTheDocument();
  });

  it('aisla el fallo de un remote sin tumbar el resto del shell', () => {
    silenceReactErrorLog();

    render(
      <>
        <nav>Menu del shell</nav>
        <RemoteBoundary name="Personajes">
          <Boom />
        </RemoteBoundary>
      </>,
    );

    expect(screen.getByText('No se pudo cargar Personajes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument();
    // Lo que de verdad se prueba aqui: el shell sigue de pie.
    expect(screen.getByText('Menu del shell')).toBeInTheDocument();
  });

  it('nombra el remote caido en el log, para saber cual de los dos fue', () => {
    const consoleError = silenceReactErrorLog();

    render(
      <RemoteBoundary name="Detalle">
        <Boom />
      </RemoteBoundary>,
    );

    expect(consoleError).toHaveBeenCalledWith(
      '[shell] remote "Detalle" failed',
      expect.objectContaining({ message: 'remoteEntry.js 404' }),
    );
  });

  it('muestra el skeleton mientras el remote se esta descargando', () => {
    // `lazy` con una promesa que no resuelve = remote aun en vuelo.
    const Pending = lazy(() => new Promise<never>(() => {}));

    const { container } = render(
      <RemoteBoundary name="Personajes">
        <Pending />
      </RemoteBoundary>,
    );

    expect(container.querySelector('.ant-skeleton')).not.toBeNull();
  });
});
