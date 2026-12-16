import Nav from '../layouts/Nav';
import { useState, useMemo, useEffect, useCallback, memo } from 'react';
import { Search, ChevronDown, LayoutGrid, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOptions } from '/src/utils/optionsContext';
import Pagination from '../components/Pagination';
import styles from '../styles/apps.module.css';
import theme from '../styles/theming.module.css';
import clsx from 'clsx';

const SORT_OPTIONS = [
  { value: 'categorical', label: 'Categorical' },
  { value: 'alphabetical', label: 'Alphabetical' },
  { value: 'newest', label: 'Newest' },
];

const AppCard = memo(({ app, onClick, fallbackMap, onImgError, itemTheme, itemStyles }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      type="button"
      className={clsx(
        itemStyles.app,
        'lumen-app-card',
        'lumen-app-entry',
        itemTheme.appItemColor,
        itemTheme[`theme-${itemTheme.current || 'default'}`],
      )}
      disabled={app.disabled}
      onClick={() => onClick(app)}
      aria-label={`Open ${app.appName}`}
    >
      <span className="lumen-app-icon relative">
        {!loaded && !fallbackMap[app.appName] && (
          <div className="absolute inset-0 bg-gray-700 animate-pulse" />
        )}
        {fallbackMap[app.appName] ? (
          <LayoutGrid className="w-full h-full" />
        ) : (
          <img
            src={app.icon}
            alt=""
            draggable="false"
            loading="lazy"
            className="w-full h-full object-cover"
            onLoad={() => setLoaded(true)}
            onError={() => onImgError(app.appName)}
          />
        )}
      </span>
      <span className="lumen-app-entry-copy">
        <span className="lumen-app-entry-name">{app.appName}</span>
        <span className="lumen-app-entry-description">{app.desc || 'Open in Lumen'}</span>
      </span>
      <ArrowUpRight className="lumen-app-entry-arrow" size={17} aria-hidden="true" />
    </button>
  );
});

const Apps = memo(() => {
  const nav = useNavigate();
  const { options } = useOptions();

  const [appsList, setAppsList] = useState([]);
  useEffect(() => {
    let a = true;
    import('../data/apps.json').then((m) => a && setAppsList(m.default?.apps || []));
    return () => {
      a = false;
    };
  }, []);

  const [q, setQ] = useState('');
  const [sort, setSort] = useState('categorical');
  const [page, setPage] = useState(1);
  const [fallback, setFallback] = useState({});

  const perPage = options.itemsPerPage || 20;

  const indexedApps = useMemo(() => appsList.map((a, i) => ({ ...a, __i: i })), [appsList]);

  const sortedApps = useMemo(() => {
    switch (sort) {
      case 'alphabetical':
        return [...indexedApps].sort((a, b) =>
          a.appName.localeCompare(b.appName, undefined, { sensitivity: 'base' }),
        );
      case 'categorical':
        return [...indexedApps].sort(
          (a, b) =>
            (a.desc || '').localeCompare(b.desc || '', undefined, { sensitivity: 'base' }) ||
            a.appName.localeCompare(b.appName, undefined, { sensitivity: 'base' }),
        );
      case 'newest':
        return [...indexedApps].sort((a, b) => b.__i - a.__i);
      default:
        return indexedApps;
    }
  }, [indexedApps, sort]);

  const filtered = useMemo(() => {
    const fq = q.toLowerCase().replace(/\s/g, '');
    const filteredApps = sortedApps.filter((a) => a.appName.toLowerCase().replace(/\s/g, '').includes(fq));
    const totalPages = Math.ceil(filteredApps.length / perPage);
    const paged = filteredApps.slice((page - 1) * perPage, page * perPage);
    return { filteredApps, paged, totalPages };
  }, [sortedApps, q, page, perPage]);

  useEffect(() => {
    if (page > filtered.totalPages && filtered.totalPages > 0) setPage(1);
  }, [page, filtered.totalPages]);

  const navApp = useCallback(
    (app) => {
      if (!app) return;
      nav("/search", {
        state: {
          url: app.url,
        }
      });
    },
    [nav],
  );

  const handleSearch = useCallback((e) => {
    setQ(e.target.value);
    setPage(1);
  }, []);

  const handleImgError = useCallback(
    (name) => setFallback((prev) => ({ ...prev, [name]: true })),
    [],
  );

  const searchBarCls = useMemo(
    () => clsx(theme.appsSearchColor, theme[`theme-${options.theme || 'dark'}`]),
    [options.theme],
  );

  const placeholder = useMemo(() => `Search ${appsList.length} apps`, [appsList.length]);

  return (
    <div className={`${styles.appContainer} lumen-library-page lumen-apps-page mx-auto`}>
      <header className="lumen-library-heading">
        <div className="lumen-library-title">
          <h1>Apps</h1>
          <p>{appsList.length} apps</p>
        </div>
      </header>

      <div className="lumen-apps-toolbar">
        <div
          className={clsx('lumen-library-search relative flex items-center gap-2.5', searchBarCls)}
        >
          <Search className="w-4 h-4 shrink-0" />
          <input
            type="text"
            placeholder={placeholder}
            value={q}
            onChange={handleSearch}
            className="flex-1 bg-transparent outline-none text-sm"
          />
        </div>
        <label className="lumen-library-sort">
          <span>Sort by</span>
          <select
            aria-label="Sort apps"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
      </div>

      <div className="lumen-app-grid flex flex-wrap justify-center pb-2">
        {filtered.paged.map((app) => (
          <AppCard
            key={app.appName}
            app={app}
            onClick={navApp}
            fallbackMap={fallback}
            onImgError={handleImgError}
            itemTheme={{ ...theme, current: options.theme || 'dark' }}
            itemStyles={styles}
          />
        ))}
      </div>

      {filtered.filteredApps.length === 0 && (
        <div className="lumen-library-empty">
          <p>No apps match “{q}”.</p>
          <span>Try a shorter search.</span>
        </div>
      )}

      {filtered.filteredApps.length > perPage && (
        <div className="flex flex-col items-center pb-7">
          <Pagination
            count={filtered.totalPages}
            page={page}
            onChange={(_, v) => setPage(v)}
            options={options}
          />
        </div>
      )}
    </div>
  );
});

Apps.displayName = 'Apps';

const AppLayout = () => {
  const { options } = useOptions();
  const scrollCls = clsx(
    'scrollbar scrollbar-thin scrollbar-track-transparent',
    !options?.type || options.type === 'dark'
      ? 'scrollbar-thumb-gray-600'
      : 'scrollbar-thumb-gray-500',
  );

  return (
    <div className="lumen-page-frame flex h-screen overflow-hidden">
      <Nav />
      <div className={clsx('lumen-page-content flex-1 overflow-y-auto', scrollCls)}>
        <Apps />
      </div>
    </div>
  );
};

export default AppLayout;
