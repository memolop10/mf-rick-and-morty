import { Navigate, Route, Routes } from 'react-router';
import AppLayout from './layout/AppLayout';
import CharactersPage from './routes/CharactersPage';
import CharacterDetailPage from './routes/CharacterDetailPage';
import NotFoundPage from './routes/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/characters" replace />} />
        <Route path="characters" element={<CharactersPage />} />
        <Route path="characters/:id" element={<CharacterDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
