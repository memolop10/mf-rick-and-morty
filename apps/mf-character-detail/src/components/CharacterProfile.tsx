import { Card, Descriptions, Tag, Typography, theme } from 'antd';
import { EnvironmentOutlined, GlobalOutlined } from '@ant-design/icons';
import type { Character, CharacterStatus } from '@rm/shared';
import CharacterImage from './CharacterImage';

const { Title, Text } = Typography;

// Mapeo propio del remote: cada microfrontend es dueño de como se presenta
// lo que recibe. Mantener @rm/shared como paquete de contratos (sin React ni
// antd) es lo que permite que los remotes evolucionen por separado.
const STATUS_COLOR: Record<CharacterStatus, string> = {
  Alive: 'success',
  Dead: 'error',
  unknown: 'default',
};

const STATUS_LABEL: Record<CharacterStatus, string> = {
  Alive: 'Alive',
  Dead: 'Dead',
  unknown: 'Unknown',
};

export default function CharacterProfile({ character }: { character: Character }) {
  const { token } = theme.useToken();

  const items = [
    { key: 'species', label: 'Especie', children: character.species },
    { key: 'gender', label: 'Género', children: character.gender },
    // `type` es texto libre y viene vacio en la mayoria de personajes:
    // mostrar una fila en blanco seria ruido.
    ...(character.type
      ? [{ key: 'type', label: 'Tipo', children: character.type }]
      : []),
    {
      key: 'origin',
      label: (
        <>
          <GlobalOutlined /> Origen
        </>
      ),
      children: character.origin.name,
    },
    {
      key: 'location',
      label: (
        <>
          <EnvironmentOutlined /> Última ubicación
        </>
      ),
      children: character.location.name,
    },
  ];

  return (
    <Card styles={{ body: { display: 'flex', flexWrap: 'wrap', gap: token.marginLG } }}>
      <CharacterImage
        src={character.image}
        alt={character.name}
        // La ficha tiene una sola imagen y es el contenido: nada que diferir.
        loading="eager"
        style={{
          width: 240,
          aspectRatio: '1 / 1',
          height: 'auto',
          objectFit: 'cover',
          borderRadius: token.borderRadiusLG,
          background: token.colorFillQuaternary,
          flex: '0 0 auto',
        }}
      />

      <div style={{ flex: '1 1 280px', minWidth: 0 }}>
        <Title level={3} style={{ marginTop: 0, marginBottom: token.marginXS }}>
          {character.name}
        </Title>

        <Tag color={STATUS_COLOR[character.status]} style={{ marginBottom: token.margin }}>
          {STATUS_LABEL[character.status]}
        </Tag>

        <Descriptions column={1} size="small" items={items} />

        <Text type="secondary" style={{ fontSize: 12 }}>
          Aparece en {character.episode.length}{' '}
          {character.episode.length === 1 ? 'episodio' : 'episodios'}
        </Text>
      </div>
    </Card>
  );
}
