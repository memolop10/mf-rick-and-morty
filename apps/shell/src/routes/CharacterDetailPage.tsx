import { lazy } from 'react';
import { useNavigate, useParams } from 'react-router';
import RemoteBoundary from '../components/RemoteBoundary';
import NotFoundPage from './NotFoundPage';

const CharacterDetailApp = lazy(() => import('mfCharacterDetail/CharacterDetailApp'));

export default function CharacterDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const characterId = Number(id);

  if (!Number.isInteger(characterId) || characterId <= 0) return <NotFoundPage />;

  return (
    <RemoteBoundary name="MF-CharacterDetail">
      <CharacterDetailApp characterId={characterId} onBack={() => navigate(-1)} />
    </RemoteBoundary>
  );
}
