import { Card, Tag, Typography, theme } from 'antd';
import type { Character, CharacterStatus } from '@rm/shared';
import CharacterImage from './CharacterImage';

const { Text } = Typography;

/** Los presets de antd derivan del tema activo, asi que el color sigue al dark mode. */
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

interface CharacterCardProps {
  character: Character;
  onSelect?: (id: number) => void;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', gap: 6, minWidth: 0 }}>
      <Text type="secondary" style={{ fontSize: 12, flex: '0 0 auto' }}>
        {label}
      </Text>
      <Text style={{ fontSize: 12 }} ellipsis>
        {value}
      </Text>
    </div>
  );
}

export default function CharacterCard({ character, onSelect }: CharacterCardProps) {
  const { token } = theme.useToken();

  return (
    <Card
      hoverable={Boolean(onSelect)}
      onClick={onSelect ? () => onSelect(character.id) : undefined}
      styles={{ body: { padding: token.paddingSM } }}
      cover={
        <CharacterImage
          src={character.image}
          alt={character.name}
          loading="lazy"
          style={{
            // Caja de proporcion fija: la imagen reserva su sitio antes de
            // cargar, asi el grid no da saltos al ir llegando.
            aspectRatio: '1 / 1',
            width: '100%',
            height: 'auto',
            objectFit: 'cover',
            display: 'block',
            background: token.colorFillQuaternary,
          }}
        />
      }
    >
      <Text
        strong
        ellipsis={{ tooltip: character.name }}
        style={{ display: 'block', marginBottom: token.marginXXS }}
      >
        {character.name}
      </Text>

      <Tag
        color={STATUS_COLOR[character.status]}
        style={{ marginBottom: token.marginXS, marginInlineEnd: 0 }}
      >
        {STATUS_LABEL[character.status]}
      </Tag>

      <Field label="Especie:" value={character.species} />
      <Field label="Género:" value={character.gender} />
    </Card>
  );
}
