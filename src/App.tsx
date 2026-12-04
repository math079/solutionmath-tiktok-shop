import React from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import StoreShell from './components/StoreShell';

export function App() {
  return (
    <ThemeProvider>
      <StoreShell />
    </ThemeProvider>
  );
}

export default App;
