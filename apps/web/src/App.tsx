import {Navigate, Route, Routes} from 'react-router-dom';
import {GameSetupPage} from './pages/GameSetupPage.tsx';
import {HomePage} from './pages/HomePage.tsx';
import {PlayerSetupPage} from './pages/PlayerSetupPage.tsx';
import {SettingsPage} from './pages/SettingsPage.tsx';
import {StartWordPlaceholderPage} from './pages/StartWordPlaceholderPage.tsx';
import {PassAndPlaySetupProvider} from './pass-and-play/PassAndPlaySetupProvider.tsx';

function App() {
  return (
    <PassAndPlaySetupProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/setup" element={<GameSetupPage />} />
        <Route path="/players" element={<PlayerSetupPage />} />
        <Route path="/start-word" element={<StartWordPlaceholderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PassAndPlaySetupProvider>
  );
}

export default App;
