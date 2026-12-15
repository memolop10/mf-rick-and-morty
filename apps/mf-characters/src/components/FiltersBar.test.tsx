import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EMPTY_QUERY, type CharactersQuery } from '@rm/shared';
import FiltersBar from './FiltersBar';

const setup = (overrides: Partial<React.ComponentProps<typeof FiltersBar>> = {}) => {
  const props = {
    nameInput: '',
    onNameInputChange: vi.fn(),
    query: EMPTY_QUERY satisfies CharactersQuery,
    onChange: vi.fn(),
    onClear: vi.fn(),
    ...overrides,
  };

  return { ...props, ...render(<FiltersBar {...props} />) };
};

/** El placeholder de un Select de antd lleva `pointer-events: none`: hay que
 *  abrirlo por su combobox interno, no por el texto. */
const openSelect = async (placeholder: string) => {
  const select = screen.getByText(placeholder).closest('.ant-select');
  await userEvent.click(select!.querySelector('input')!);
};

describe('FiltersBar', () => {
  it('sube cada pulsacion al padre, que es quien guarda el valor', async () => {
    const { onNameInputChange } = setup();

    await userEvent.type(screen.getByPlaceholderText('Buscar por nombre'), 'ri');

    // El input es controlado por el padre, asi que cada tecla llega sola.
    expect(onNameInputChange).toHaveBeenCalledTimes(2);
    expect(onNameInputChange).toHaveBeenLastCalledWith('i');
  });

  it('solo ofrece "Limpiar" cuando hay algun filtro puesto', async () => {
    setup();
    expect(screen.queryByRole('button', { name: /limpiar/i })).not.toBeInTheDocument();

    const { onClear } = setup({ query: { page: 1, status: 'Dead' } });
    await userEvent.click(screen.getByRole('button', { name: /limpiar/i }));

    expect(onClear).toHaveBeenCalledOnce();
  });

  it('emite el filtro elegido en el desplegable de estado', async () => {
    const { onChange } = setup();

    await openSelect('Estado');
    await userEvent.click(await screen.findByTitle('Dead'));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ status: 'Dead' });
  });

  it('concuerda el contador con el total y lo oculta mientras carga', () => {
    const singular = setup({ total: 1 }).container;
    expect(singular.querySelector('.ant-space')).toHaveTextContent('1 personaje');

    const plural = setup({ total: 826 }).container;
    expect(plural.querySelector('.ant-space')).toHaveTextContent('826 personajes');

    // `total: undefined` es "aun no se sabe": mejor nada que un 0 que miente.
    const loading = setup({ total: undefined }).container;
    expect(loading.querySelector('.ant-space')).toBeNull();
  });
});
