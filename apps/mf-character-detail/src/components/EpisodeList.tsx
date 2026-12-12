import { Alert, Button, Card, List, Skeleton, Tag, Typography, theme } from 'antd';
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
        <List
          size="small"
          dataSource={episodes ?? []}
          renderItem={(episode) => (
            <List.Item>
              <List.Item.Meta
                avatar={<Tag color="processing">{episode.episode}</Tag>}
                title={<Text>{episode.name}</Text>}
                description={
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {episode.air_date}
                  </Text>
                }
              />
            </List.Item>
          )}
        />
      )}
    </Card>
  );
}
