import { Alert, Button, Card, Listy, Skeleton, Tag, Typography, theme } from 'antd';
import type { Episode } from '@rm/shared';

const { Text } = Typography;

interface EpisodeListProps {
  episodes: Episode[] | undefined;
  loading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export default function EpisodeList({ episodes, loading, isError, onRetry }: EpisodeListProps) {
  const { token } = theme.useToken();

  return (
    <Card
      title={`Episodios${episodes ? ` (${episodes.length})` : ''}`}
      style={{ marginTop: token.margin }}
    >
      {/* El fallo de episodios no tumba la vista: el personaje sigue
          visible arriba y aqui solo degradamos esta seccion. */}
      {isError ? (
        <Alert
          type="warning"
          showIcon
          message="No pudimos cargar los episodios"
          action={
            <Button size="small" onClick={onRetry}>
              Reintentar
            </Button>
          }
        />
      ) : loading ? (
        <Skeleton active paragraph={{ rows: 5 }} />
      ) : (
        // `Listy` sustituye al `List` de antd, deprecado desde la 6.6.
        <Listy
          items={episodes ?? []}
          rowKey="id"
          itemRender={(episode: Episode, index: number) => (
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: token.marginSM,
                paddingBlock: token.paddingXS,
                borderTop: index === 0 ? undefined : `1px solid ${token.colorSplit}`,
              }}
            >
              <Tag color="processing" style={{ marginInlineEnd: 0, flex: '0 0 auto' }}>
                {episode.episode}
              </Tag>
              <div style={{ minWidth: 0 }}>
                <Text strong ellipsis={{ tooltip: episode.name }} style={{ display: 'block' }}>
                  {episode.name}
                </Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {episode.air_date}
                </Text>
              </div>
            </div>
          )}
        />
      )}
    </Card>
  );
}
