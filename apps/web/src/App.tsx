import {ThemeToggle} from './theme/ThemeToggle.tsx';

function App() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-text">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-end py-3">
          <ThemeToggle />
        </header>
        <main className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Word Clash</h1>
          <p className="text-sm text-text-muted">
            Application shell — home and gameplay screens come next.
          </p>
        </main>
      </div>
    </div>
  );
}

export default App;