import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Character } from '@rm/shared';
import CharactersGrid from './CharactersGrid';

const character = (id: number, name: string): Character => ({
  id,
  name,
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: `https://rickandmortyapi.com/api/character/${id}`,
  created: '2017-11-04T18:48:46.250Z',
});

describe('CharactersGrid', () => {
  it('pinta un skeleton por tarjeta de la pagina mientras carga', () => {
    const { container } = render(<CharactersGrid characters={[]} loading />);

    // 20 es lo que sirve la API por pagina: el hueco reservado coincide con
    // lo que va a llegar, asi el layout no salta.
    expect(container.querySelectorAll('.ant-skeleton')).toHaveLength(20);
  });

  it('pinta una tarjeta por personaje cuando ya hay datos', () => {
    render(
      <CharactersGrid
        characters={[character(1, 'Rick Sanchez'), character(2, 'Morty Smith')]}
      />,
    );

    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(screen.queryByText('Summer Smith')).not.toBeInTheDocument();
  });

  it('avisa al shell con el id del personaje al hacer clic', async () => {
    const onSelect = vi.fn();
    render(<CharactersGrid characters={[character(2, 'Morty Smith')]} onSelect={onSelect} />);

    await userEvent.click(screen.getByText('Morty Smith'));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(2);
  });

  it('no hace la tarjeta clicable si el host no pasa onSelect', async () => {
    render(<CharactersGrid characters={[character(2, 'Morty Smith')]} />);

    await userEvent.click(screen.getByText('Morty Smith'));

    expect(document.querySelector('.ant-card-hoverable')).toBeNull();
  });
});
