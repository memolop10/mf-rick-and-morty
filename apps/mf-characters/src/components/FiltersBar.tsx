import { Button, Input, Select, Space, theme } from 'antd';
import { ClearOutlined, SearchOutlined } from '@ant-design/icons';
import {
  GENDER_OPTIONS,
  SPECIES_OPTIONS,
  STATUS_OPTIONS,
  type CharacterGender,
  type CharacterStatus,
  type CharactersQuery,
} from '@rm/shared';

interface FiltersBarProps {
  /** Valor sin debounce del input: lo controla el padre para no perder pulsaciones. */
  nameInput: string;
  onNameInputChange: (value: string) => void;
  query: CharactersQuery;
  onChange: (patch: Partial<CharactersQuery>) => void;
  onClear: () => void;
  /** Total de coincidencias, para dar feedback de que el filtro hizo algo. */
  total?: number;
}

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value === 'unknown' ? 'Unknown' : value }));

export default function FiltersBar({
  nameInput,
  onNameInputChange,
  query,
  onChange,
  onClear,
  total,
}: FiltersBarProps) {
  const { token } = theme.useToken();

  const hasFilters = Boolean(query.name || query.status || query.species || query.gender);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: token.marginXS,
        alignItems: 'center',
        marginBottom: token.margin,
      }}
    >
      <Input
        allowClear
        value={nameInput}
        onChange={(event) => onNameInputChange(event.target.value)}
        placeholder="Buscar por nombre"
        prefix={<SearchOutlined />}
        style={{ flex: '1 1 240px', minWidth: 200, maxWidth: 360 }}
      />

      <Select
        allowClear
        value={query.status ?? null}
        onChange={(value: CharacterStatus | null) => onChange({ status: value ?? undefined })}
        options={toOptions(STATUS_OPTIONS)}
        placeholder="Estado"
        style={{ flex: '0 1 150px', minWidth: 130 }}
      />

      <Select
        allowClear
        showSearch
        value={query.species ?? null}
        onChange={(value: string | null) => onChange({ species: value ?? undefined })}
        options={toOptions(SPECIES_OPTIONS)}
        placeholder="Especie"
        style={{ flex: '0 1 190px', minWidth: 150 }}
      />

      <Select
        allowClear
        value={query.gender ?? null}
        onChange={(value: CharacterGender | null) => onChange({ gender: value ?? undefined })}
        options={toOptions(GENDER_OPTIONS)}
        placeholder="Género"
        style={{ flex: '0 1 160px', minWidth: 140 }}
      />

      {hasFilters && (
        <Button icon={<ClearOutlined />} onClick={onClear}>
          Limpiar
        </Button>
      )}

      {total !== undefined && (
        <Space style={{ marginInlineStart: 'auto', color: token.colorTextTertiary }}>
          {total} {total === 1 ? 'personaje' : 'personajes'}
        </Space>
      )}
    </div>
  );
}
