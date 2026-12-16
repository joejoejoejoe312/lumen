import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const OptionsContext = createContext();

const legacyPalette = {
  bgColor: [['#111827', '#111310'], '#080b0a'],
  bgDesignColor: [['66, 69, 73', '102, 105, 109'], '181, 235, 205'],
  siteTextColor: [['#a0b0c8', '#e3e1d6'], '#edf1ec'],
  navItemActive: [['#c1d4f1', '#c8a86a'], '#b5ebcd'],
  settingsSearchBar: [['#3c475a', '#252821'], '#141916'],
  settingsPanelItemBackgroundColor: [['#405a77', '#30342a'], '#1a2a22'],
  settingsDropdownColor: [['#162337', '#191c18'], '#111613'],
  settingsContainerColor: [['#18283e', '#1c1f1b'], '#0f1411'],
  quickModalBgColor: [['#252f3e', '#252820'], '#141916'],
  paginationTextColor: [['#9baec8', '#aaa895'], '#a0aca4'],
  paginationBgColor: [['#141d2b', '#171a16'], '#111613'],
  paginationSelectedColor: [['#75b3e8', '#c8a86a'], '#b5ebcd'],
  switchEnabledColor: [['#4c6c91', '#8c7c4f'], '#427f5f'],
  tabColor: [['#111e2fb0', '#1b1e19'], '#111613'],
  tabOutline: [['#344646', '#33362d'], '#2c3932'],
  barColor: [['#09121e', '#111310'], '#080b0a'],
  tabBarColor: [['#070e15', '#171916'], '#111613'],
  omninputColor: [['#06080d8f', '#1a1d188f'], '#111613'],
  menuColor: [['#1a252f', '#1c1f1b'], '#151b17'],
};

const getStoredOptions = () => {
  try {
    const options = JSON.parse(localStorage.getItem('options') || '{}');
    if (options.theme && options.theme !== 'default') return options;

    const migrated = { ...options, theme: options.theme || 'dark' };
    for (const [key, [oldValues, newValue]] of Object.entries(legacyPalette)) {
      if (oldValues.includes(migrated[key])) migrated[key] = newValue;
    }
    return migrated;
  } catch {
    return {};
  }
};

export const OptionsProvider = ({ children }) => {
  const [options, setOptions] = useState(getStoredOptions);

  useEffect(() => {
    try {
      localStorage.setItem('options', JSON.stringify(options));
    } catch {}
  }, [options]);

  const updateOption = useCallback((obj, immediate = true) => {
    if (!obj || typeof obj !== 'object') return;

    const current = getStoredOptions();
    const updated = { ...current, ...obj };

    try {
      localStorage.setItem('options', JSON.stringify(updated));
    } catch {}

    if (immediate) {
      setOptions((prev) => ({ ...prev, ...obj }));
    }
  }, []);

  const contextValue = useMemo(() => ({ options, updateOption }), [options, updateOption]);

  return <OptionsContext.Provider value={contextValue}>{children}</OptionsContext.Provider>;
};

export const useOptions = () => {
  const context = useContext(OptionsContext);
  if (!context) {
    throw new Error('useOptions must be used within an OptionsProvider');
  }
  return context;
};
