import Nav from '../layouts/Nav';
import { useState, useMemo, useEffect, useCallback, memo } from 'react';
import { Search, LayoutGrid, Play, Download, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOptions } from '/src/utils/optionsContext';
import Pagination from '../components/Pagination';
import styles from '../styles/apps.module.css';
import theme from '../styles/theming.module.css';
import clsx from 'clsx';

const AppCard = memo(({ app, onClick, fallbackMap, onImgError, itemTheme }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      type="button"
      className={clsx('lumen-game-card', itemTheme.appItemColor, itemTheme[`theme-${itemTheme.current || 'default'}`])}
      disabled={app.disabled}
      onClick={() => onClick(app)}
      aria-label={`Play ${app.appName}`}
    >
      <span className="lumen-game-art relative">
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
      <span className="lumen-game-copy">
        <span className="lumen-game-name">{app.appName}</span>
      </span>
      <span className="lumen-game-launch" aria-hidden="true">
        <Play size={14} fill="currentColor" />
        <ArrowUpRight size={15} />
      </span>
    </button>
  );
});

const Games = memo(() => {
  const nav = useNavigate();
  const { options } = useOptions();

  const [data, setData] = useState({});
  useEffect(() => {
    let a = true;
    import('../data/apps.json').then((m) => a && setData(m.default?.games || {}));
    return () => {
      a = false;
    };
  }, []);

  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [fallback, setFallback] = useState({});
  const [dlCount, setDlCount] = useState(0);
  const [showDl, setShowDl] = useState(false);
  const [dlGames, setDlGames] = useState([]);

  useEffect(() => {
    import('../utils/localGmLoader').then(async (m) => {
      const loader = new m.default();
      await loader.cleanupOld();
      const gms = await loader.getAllGms();
      setDlCount(gms.length);
      setDlGames(gms);
    }).catch(() => {});
  }, []);

  const perPage = options.itemsPerPage || 20;

  const all = useMemo(
    () => Object.entries(data)
      .flatMap(([gameCategory, games]) =>
        games.map((game) => ({ ...game, category: gameCategory })),
      )
      .sort((a, b) =>
        a.appName.localeCompare(b.appName, undefined, { sensitivity: 'base' }) ||
        a.category.localeCompare(b.category, undefined, { sensitivity: 'base' }),
      ),
    [data],
  );

  const filtered = useMemo(() => {
    let toFilter = all;

    if (showDl) {
      const dlNames = new Set(dlGames.map((game) => game.name));
      toFilter = all.filter((game) => {
        const firstUrl = Array.isArray(game.url) ? game.url[0] : game.url;
        const gmName = firstUrl?.split('/').pop()?.replace('.zip', '');
        return gmName && dlNames.has(gmName);
      });
    }

    if (q) {
      const fq = q.toLowerCase().trim().replace(/\s/g, '');
      toFilter = toFilter.filter((game) => {
        const gameName = game.appName.toLowerCase().replace(/\s/g, '');
        return gameName.includes(fq);
      });
    }

    const total = Math.ceil(toFilter.length / perPage);
    const paged = toFilter.slice((page - 1) * perPage, page * perPage);
    return { filteredGames: toFilter, paged, totalPages: total };
  }, [all, showDl, dlGames, q, page, perPage]);

  useEffect(() => {
    if (page > filtered.totalPages && filtered.totalPages > 0) setPage(1);
  }, [page, filtered.totalPages]);

  const navApp = useCallback(
    (app) => {
      if (!app) return;
      nav('/docs/r/', { state: { app } });
    },
    [nav],
  );

  const handleSearch = useCallback((e) => {
    setQ(e.target.value);
    setPage(1);
  }, []);

  const handleViewDl = useCallback(() => {
    setShowDl((current) => !current);
    setQ('');
    setPage(1);
  }, []);

  const handleImgError = useCallback(
    (name) => setFallback((prev) => ({ ...prev, [name]: true })),
    [],
  );

  const searchCls = useMemo(
    () => clsx(theme.appsSearchColor, theme[`theme-${options.theme || 'dark'}`]),
    [options.theme],
  );

  const placeholder = useMemo(() => `Search ${all.length} games`, [all.length]);
  const pageTitle = showDl ? 'Downloaded games' : 'Games';

  return (
    <div className={`${styles.appContainer} lumen-library-page lumen-games-page mx-auto`}>
      <header className="lumen-library-heading">
        <div className="lumen-library-title">
          <h1>{pageTitle}</h1>
          <p>{showDl ? `${dlGames.length} stored locally` : `${all.length} games, sorted A-Z`}</p>
        </div>
      </header>

      <div className="lumen-games-toolbar">
        <div
          className={clsx(
            'lumen-library-search relative flex items-center gap-2.5',
            searchCls,
          )}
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
        {dlCount > 0 && (
          <button
            type="button"
            className={clsx('lumen-download-games', showDl && 'is-active')}
            onClick={handleViewDl}
            aria-pressed={showDl}
          >
            {showDl ? <LayoutGrid size={15} /> : <Download size={15} />}
            <span>{showDl ? 'All games' : 'Downloaded'}</span>
            <span className="lumen-download-count">{dlCount}</span>
          </button>
        )}
      </div>

      {filtered.paged.length > 0 ? (
        <div className="lumen-game-grid">
          {filtered.paged.map((game) => (
            <AppCard
              key={`${game.category}-${game.appName}`}
              app={game}
              onClick={navApp}
              fallbackMap={fallback}
              onImgError={handleImgError}
              itemTheme={{ ...theme, current: options.theme || 'dark' }}
            />
          ))}
        </div>
      ) : (
        <div className="lumen-library-empty">
          <p>
            {q
              ? `No games match “${q}”.`
              : showDl
                ? 'No downloaded games found.'
                : 'No games available.'}
          </p>
          <span>
            {q
              ? 'Try another search.'
              : showDl
                ? 'Browse all games to keep playing.'
                : 'Try again later.'}
          </span>
        </div>
      )}

      {filtered.filteredGames.length > perPage && (
        <div className="lumen-games-pagination">
          <Pagination
            count={filtered.totalPages}
            page={page}
            onChange={(_, value) => setPage(value)}
            options={options}
          />
        </div>
      )}
    </div>
  );
});

Games.displayName = 'Games';

const GamesLayout = () => {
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
        <Games />
      </div>
    </div>
  );
};

export default GamesLayout;
