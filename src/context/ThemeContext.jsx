import React, { createContext, useContext, useState, useEffect } from 'react';

export const SHIRU_HUES = [220, 195, 265, 38, 160];
const THEME_STORAGE_KEY = 'shiru_lamp_theme_v1';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [hueIndex, setHueIndex] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}');
      return typeof saved.hueIndex === 'number' ? saved.hueIndex : 0;
    } catch {
      return 0;
    }
  });

  const [lampOn, setLampOn] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}');
      return typeof saved.lampOn === 'boolean' ? saved.lampOn : true;
    } catch {
      return true;
    }
  });

  const currentHue = SHIRU_HUES[hueIndex % SHIRU_HUES.length];
  const currentAlpha = lampOn ? 1 : 0.14;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--h', String(currentHue));
    root.style.setProperty('--a', String(currentAlpha));
    root.style.setProperty(
      '--accent',
      `hsl(var(--h) calc(var(--a) * 75%) 78%)`
    );
    root.style.setProperty(
      '--accent-soft',
      `hsl(var(--h) calc(var(--a) * 70%) 65% / calc(0.12 + var(--a) * 0.2))`
    );

    try {
      localStorage.setItem(
        THEME_STORAGE_KEY,
        JSON.stringify({ hueIndex, lampOn })
      );
    } catch (e) {
      console.warn(e);
    }
  }, [hueIndex, lampOn, currentHue, currentAlpha]);

  const cycleHue = () => {
    setLampOn(true);
    setHueIndex((prev) => (prev + 1) % SHIRU_HUES.length);
  };

  const toggleLamp = () => {
    setLampOn((prev) => !prev);
  };

  return (
    <ThemeContext.Provider
      value={{
        hueIndex,
        setHueIndex,
        lampOn,
        setLampOn,
        currentHue,
        currentAlpha,
        cycleHue,
        toggleLamp
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}