import { QueryClientProvider } from '@tanstack/react-query';
import { Button, Result, Skeleton, Card, theme } from 'antd';
import { ArrowLeftOutlined, FrownOutlined } from '@ant-design/icons';
import { ApiError, type CharacterDetailAppProps } from '@rm/shared';
import { queryClient } from './queryClient';
import { useCharacter, useEpisodes } from './hooks/useCharacterDetail';
import CharacterProfile from './components/CharacterProfile';
import EpisodeList from './components/EpisodeList';

function CharacterDetailView({ characterId, onBack }: CharacterDetailAppProps) {
  const { token } = theme.useToken();
  const character = useCharacter(characterId);
  const episodes = useEpisodes(characterId, character.data?.episode);

  const backButton = onBack ? (
    <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
      Volver al listado
    </Button>
  ) : null;

  if (character.isError) {
    // Aqui el 404 SI es un error: el id no existe. Es lo contrario que en el
    // listado, donde un 404 solo significa "sin coincidencias".
    const notFound = character.error instanceof ApiError && character.error.status === 404;

    return (
      <Result
        // No usamos status='404': antd ignora el prop `icon` en ese status y
        // pinta siempre su ilustracion clara, que desentona con el tema oscuro.
        status={notFound ? 'warning' : 'error'}
        {...(notFound
          ? { icon: <FrownOutlined style={{ color: token.colorTextTertiary }} /> }
          : {})}
        title={notFound ? 'Personaje no encontrado' : 'No pudimos cargar el personaje'}
        subTitle={
          notFound
            ? `No existe ningún personaje con el id ${characterId}.`
            : 'Revisa tu conexión e inténtalo de nuevo.'
        }
        extra={[
          notFound ? null : (
            <Button key="retry" type="primary" onClick={() => character.refetch()}>
              Reintentar
            </Button>
          ),
          backButton,
        ]}
      />
    );
  }

  return (
    <>
      <div style={{ marginBottom: token.margin }}>{backButton}</div>

      {character.isPending ? (
        <Card>
          <Skeleton active avatar={{ size: 160, shape: 'square' }} paragraph={{ rows: 5 }} />
        </Card>
      ) : (
        <CharacterProfile character={character.data} />
      )}

      <EpisodeList
        episodes={episodes.data}
        loading={character.isPending || episodes.isPending}
        isError={episodes.isError}
        onRetry={() => episodes.refetch()}
      />
    </>
  );
}

export default function CharacterDetailApp(props: CharacterDetailAppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <CharacterDetailView {...props} />
    </QueryClientProvider>
  );
}
