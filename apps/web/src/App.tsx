import {Navigate, Route, Routes} from 'react-router-dom';
import {GameSetupPage} from './pages/GameSetupPage.tsx';
import {InstructionsPage} from './pages/InstructionsPage.tsx';
import {HomePage} from './pages/HomePage.tsx';
import {MatchResultPage} from './pages/MatchResultPage.tsx';
import {PlayPage} from './pages/PlayPage.tsx';
import {PlayerSetupPage} from './pages/PlayerSetupPage.tsx';
import {RoundResultPage} from './pages/RoundResultPage.tsx';
import {SettingsPage} from './pages/SettingsPage.tsx';
import {StartWordPage} from './pages/StartWordPage.tsx';
import {PassAndPlayProvider} from './pass-and-play/PassAndPlayProvider.tsx';
import {PassAndPlaySetupProvider} from './pass-and-play/PassAndPlaySetupProvider.tsx';

function App() {
  return (
    <PassAndPlaySetupProvider>
      <PassAndPlayProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/setup" element={<GameSetupPage />} />
          <Route path="/players" element={<PlayerSetupPage />} />
          <Route path="/start-word" element={<StartWordPage />} />
          <Route path="/instructions" element={<InstructionsPage />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/round-result" element={<RoundResultPage />} />
          <Route path="/match-result" element={<MatchResultPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PassAndPlayProvider>
    </PassAndPlaySetupProvider>
  );
}

export default App;
