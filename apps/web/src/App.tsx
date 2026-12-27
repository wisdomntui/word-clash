import {AppRoutes} from './routes/AppRoutes.tsx';
import {RootProviders} from './routes/RootProviders.tsx';

function App() {
  return (
    <RootProviders>
      <AppRoutes />
    </RootProviders>
  );
}

export default App;