import { createContext, useContext, useEffect, useState } from 'react';

// Each theme drives both the CSS variables (UI) and the 3D scene lighting.
export const THEMES = {
  volt: {
    id: 'volt',
    label: 'Cyber Volt Dark',
    scene: {
      background: '#09090b',
      fog: '#09090b',
      ambient: 0.25,
      key: '#ffffff',
      rim: '#a3e635',
      fill: '#38bdf8',
      accent: '#a3e635',
      accent2: '#38bdf8',
      floor: '#0c0c0f',
      metal: '#3f3f46',
      exposure: 1.0,
    },
  },
  titanium: {
    id: 'titanium',
    label: 'Titanium Daylight',
    scene: {
      background: '#e7e9ec',
      fog: '#e7e9ec',
      ambient: 0.9,
      key: '#ffffff',
      rim: '#4d7c0f',
      fill: '#0284c7',
      accent: '#65a30d',
      accent2: '#0284c7',
      floor: '#d4d7dc',
      metal: '#9ca3af',
      exposure: 1.1,
    },
  },
  infrared: {
    id: 'infrared',
    label: 'Infrared Recovery',
    scene: {
      background: '#0f0607',
      fog: '#0f0607',
      ambient: 0.3,
      key: '#ffd7c2',
      rim: '#f97316',
      fill: '#e11d48',
      accent: '#fb923c',
      accent2: '#f43f5e',
      floor: '#150909',
      metal: '#44302f',
      exposure: 1.0,
    },
  },
};

const ThemeContext = createContext({ theme: THEMES.volt, setThemeId: () => {} });

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    try {
      return localStorage.getItem('apex-theme') || 'volt';
    } catch {
      return 'volt';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    try {
      localStorage.setItem('apex-theme', themeId);
    } catch {
      /* ignore */
    }
  }, [themeId]);

  return (
    <ThemeContext.Provider value={{ theme: THEMES[themeId] || THEMES.volt, setThemeId }}>{children}</ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
