import React, { useState } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import StoreShell from './components/StoreShell';
import LandingPage from './components/LandingPage';

export function App() {
  const [mode, setMode] = useState<'landing' | 'app'>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('app') === '1' || window.location.hash === '#app') {
      return 'app';
    }
    return 'landing';
  });

  const openApp = () => {
    setMode('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLanding = () => {
    setMode('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ThemeProvider>
      {mode === 'app' ? (
        <StoreShell onBackToLanding={openLanding} />
      ) : (
        <LandingPage onOpenApp={openApp} />
      )}
    </ThemeProvider>
  );
}

export default App;
