import Routing from './Routing';
import ReactGA from 'react-ga4';
import Search from './pages/Search';
import lazyLoad from './lazyWrapper';
import NotFound from './pages/NotFound';
import { useEffect, useMemo, memo } from 'react';
import { useLocation } from 'react-router-dom';
import { OptionsProvider, useOptions } from './utils/optionsContext';
import { initPreload } from './utils/preload';
import { designConfig as bgDesign } from './utils/config';
import useReg from './utils/hooks/loader/useReg';
import theme from './styles/theming.module.css';
import './index.css';
import 'nprogress/nprogress.css';

const importHome = () => import('./pages/Home');
const importApps = () => import('./pages/Apps');
const importGms = () => import('./pages/Apps2');
const importSettings = () => import('./pages/Settings');

const Home = lazyLoad(importHome);
const Apps = lazyLoad(importApps);
const Apps2 = lazyLoad(importGms);
const Settings = lazyLoad(importSettings);
const Player = lazyLoad(() => import('./pages/Player'));

initPreload('/materials', importApps);
initPreload('/docs', importGms);
initPreload('/settings', importSettings);
initPreload('/', importHome);

function useTracking() {
  const location = useLocation();

  useEffect(() => {
    ReactGA.send({ hitType: 'pageview', page: location.pathname });
  }, [location]);
}

const ThemedApp = memo(() => {
  const { options } = useOptions();
  useReg();
  useTracking();

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const properties = {
      '--lumen-ink': options.siteTextColor || '#f4f4f5',
      '--lumen-accent': options.navItemActive || '#c1d4f1',
      '--lumen-surface': options.settingsDropdownColor || '#151519',
    };
    const previousProperties = Object.fromEntries(
      Object.keys(properties).map((property) => [property, root.style.getPropertyValue(property)]),
    );
    const previousColor = body.style.color;
    const previousColorScheme = root.style.colorScheme;

    Object.entries(properties).forEach(([property, value]) => root.style.setProperty(property, value));
    body.style.color = options.siteTextColor || '#f4f4f5';
    root.style.colorScheme = options.type === 'light' ? 'light' : 'dark';

    return () => {
      Object.entries(previousProperties).forEach(([property, value]) => {
        if (value) root.style.setProperty(property, value);
        else root.style.removeProperty(property);
      });
      body.style.color = previousColor;
      root.style.colorScheme = previousColorScheme;
    };
  }, [
    options.siteTextColor,
    options.navItemActive,
    options.settingsDropdownColor,
    options.type,
  ]);

  const pages = useMemo(
    () => [
      { path: '/', element: <Home /> },
      { path: '/materials', element: <Apps /> },
      { path: '/docs', element: <Apps2 /> },
      { path: '/docs/r', element: <Player /> },
      { path: '/search', element: <Search />},
      { path: '/settings', element: <Settings /> },
      { path: '/portal/k12/*', element: <NotFound /> },
      { path: '/ham/*', element: <NotFound /> },
      { path: '*', element: <NotFound /> },
    ],
    [],
  );

  const shellStyle = useMemo(() => {
    const bgDesignOption =
      bgDesign.find(({ value }) => value.bgDesign === options.bgDesign) || bgDesign[0];
    const bgDesignConfig =
      `${options.bgDesign || ''}`.toLowerCase() === 'none'
        ? 'none'
        : bgDesignOption.value.getCSS?.(options.bgDesignColor || '102, 105, 109') || 'none';
    const isDiagonalStripes = options.bgDesign === 'diagonalStripes';
    const bgPatternSize = isDiagonalStripes ? '14.142px' : '24px';

    return {
      '--lumen-bg': options.bgColor || '#0b0b0e',
      '--lumen-ink': options.siteTextColor || '#f4f4f5',
      '--lumen-accent': options.navItemActive || '#b5ebcd',
      '--lumen-surface': options.settingsDropdownColor || '#151519',
      '--lumen-panel': options.settingsContainerColor || '#0f1411',
      '--lumen-selected': options.settingsPanelItemBackgroundColor || '#1a2a22',
      '--lumen-switch-off': options.switchColor || '#ffffff1a',
      '--lumen-switch-on': options.switchEnabledColor || '#427f5f',
      '--lumen-pagination-text': options.paginationTextColor || '#a0aca4',
      '--lumen-pagination-border': options.paginationBorderColor || '#ffffff1c',
      '--lumen-pagination-bg': options.paginationBgColor || '#111613',
      '--lumen-pagination-selected': options.paginationSelectedColor || '#b5ebcd',
      '--lumen-bg-pattern': bgDesignConfig,
      '--lumen-bg-pattern-size': bgPatternSize,
      '--lumen-bg-drift-x': isDiagonalStripes ? '7.071px' : bgPatternSize,
      '--lumen-bg-drift-y': isDiagonalStripes ? '-7.071px' : bgPatternSize,
      '--lumen-bg-pattern-animation':
        bgDesignConfig === 'none' ? 'none' : 'lumen-home-pattern-drift 6s linear infinite',
      '--lumen-color-scheme': options.type === 'light' ? 'light' : 'dark',
    };
  }, [options]);

  return (
    <div
      className={`lumen-app-shell ${theme[`theme-${options.theme || 'dark'}`]}`}
      style={shellStyle}
    >
      <Routing pages={pages} />
    </div>
  );
});

ThemedApp.displayName = 'ThemedApp';

const App = () => (
  <OptionsProvider>
    <ThemedApp />
  </OptionsProvider>
);

export default App;
