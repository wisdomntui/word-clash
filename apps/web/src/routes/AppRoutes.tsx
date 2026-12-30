import {Navigate, Route, Routes} from 'react-router-dom';
import {GameSetupPage} from '../pages/GameSetupPage.tsx';
import {HomePage} from '../pages/HomePage.tsx';
import {InstructionsPage} from '../pages/InstructionsPage.tsx';
import {MatchResultPage} from '../pages/MatchResultPage.tsx';
import {PlayPage} from '../pages/PlayPage.tsx';
import {PlayerSetupPage} from '../pages/PlayerSetupPage.tsx';
import {RoundResultPage} from '../pages/RoundResultPage.tsx';
import {SettingsPage} from '../pages/SettingsPage.tsx';
import {StartWordPage} from '../pages/StartWordPage.tsx';
import {OnlineCreateRoomPage} from '../pages/OnlineCreateRoomPage.tsx';
import {OnlineHubPage} from '../pages/OnlineHubPage.tsx';
import {OnlineJoinRoomPage} from '../pages/OnlineJoinRoomPage.tsx';
import {OnlineLobbyPage} from '../pages/OnlineLobbyPage.tsx';
import {OnlineMatchResultPage} from '../pages/OnlineMatchResultPage.tsx';
import {OnlinePlayPage} from '../pages/OnlinePlayPage.tsx';
import {OnlineRoundResultPage} from '../pages/OnlineRoundResultPage.tsx';
import {OnlineStartWordPage} from '../pages/OnlineStartWordPage.tsx';
import {OnlineStartingPage} from '../pages/OnlineStartingPage.tsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/online" element={<OnlineHubPage />} />
      <Route path="/online/create" element={<OnlineCreateRoomPage />} />
      <Route path="/online/join" element={<OnlineJoinRoomPage />} />
      <Route path="/online/lobby/:code" element={<OnlineLobbyPage />} />
      <Route path="/online/starting" element={<OnlineStartingPage />} />
      <Route path="/online/start-word" element={<OnlineStartWordPage />} />
      <Route path="/online/play" element={<OnlinePlayPage />} />
      <Route path="/online/round-result" element={<OnlineRoundResultPage />} />
      <Route path="/online/match-result" element={<OnlineMatchResultPage />} />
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
  );
}