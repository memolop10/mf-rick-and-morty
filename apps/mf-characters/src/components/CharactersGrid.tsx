import { Card, Skeleton, theme } from 'antd';
import type { Character } from '@rm/shared';
import CharacterCard from './CharacterCard';

interface CharactersGridProps {
  characters: Character[];
  loading?: boolean;
  onSelect?: (id: number) => void;
}

/** Tarjetas por pagina que devuelve la API: el skeleton imita esa cantidad. */
const PAGE_SIZE = 20;

/**
 * `auto-fill` + `minmax` reparte las columnas segun el ancho disponible,
 * sin tener que calcular breakpoints con Row/Col.
 */
const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
  gap: 16,
};

export default function CharactersGrid({ characters, loading, onSelect }: CharactersGridProps) {
  const { token } = theme.useToken();

  if (loading) {
    return (
      <div style={gridStyle}>
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          <Card
            key={index}
            styles={{ body: { padding: token.paddingSM } }}
            cover={
              // Misma caja cuadrada que la imagen real: al llegar los datos
              // el layout no se mueve.
              <div style={{ aspectRatio: '1 / 1', background: token.colorFillQuaternary }} />
            }
          >
            <Skeleton active title={{ width: '80%' }} paragraph={{ rows: 2 }} />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div style={gridStyle}>
      {characters.map((character) => (
        <CharacterCard key={character.id} character={character} onSelect={onSelect} />
      ))}
    </div>
  );
}
