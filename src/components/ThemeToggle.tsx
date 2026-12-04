import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { theme, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border th-border th-surface2 hover:border-primary/40 transition-all text-xs font-medium th-text"
      title={`Alternar para tema ${theme === 'dark' ? 'claro' : 'escuro'}`}
    >
      {theme === 'dark' ? (
        <>
          <Sun size={14} className="text-amber-400" />
          <span className="hidden sm:inline">Claro</span>
        </>
      ) : (
        <>
          <Moon size={14} className="text-indigo-600" />
          <span className="hidden sm:inline">Escuro</span>
        </>
      )}
    </button>
  );
};

export default ThemeToggle;
