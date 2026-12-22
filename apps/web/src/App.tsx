import {Navigate, Route, Routes} from 'react-router-dom';
import {HomePage} from './pages/HomePage.tsx';
import {SettingsPage} from './pages/SettingsPage.tsx';
import {SetupPlaceholderPage} from './pages/SetupPlaceholderPage.tsx';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/setup" element={<SetupPlaceholderPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;