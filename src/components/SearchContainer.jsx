import clsx from 'clsx';
import { useState, useEffect, useRef, useCallback, useMemo, memo, startTransition } from 'react';
import { useNavigate } from 'react-router-dom';
import { LucideSearch, Earth, ChevronDown } from 'lucide-react';
import { useOptions } from '../utils/optionsContext';
import Logo from '../components/Logo';
import theme from '../styles/theming.module.css';
import { searchConfig } from '../utils/config';
import 'movement.css';

const SearchContainer = memo(function SearchContainer({ logo = true, cls, nav = true, navigating }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const debounceRef = useRef(null);
  const latestQuery = useRef('');
  const navigate = useNavigate();
  const { options, updateOption } = useOptions();

  const fetchResults = useCallback(async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    latestQuery.current = searchQuery;
    try {
      const response = await fetch('/return?q=' + encodeURIComponent(searchQuery));
      if (!response.ok) return setResults([]);

      const data = await response.json();
      if (latestQuery.current !== searchQuery) return;
      const list = Array.isArray(data) ? data.filter((i) => i.phrase).slice(0, 4) : [];
      startTransition(() => setResults(list));
    } catch {
      if (latestQuery.current === searchQuery) setResults([]);
    }
  }, []);

  const go = (strin) => {
    if (nav) {
      navigate("/search", {
        state: {
          url: strin,
        }
      });
    } else {
      const processedUrl = navigating.process(strin);
      if (processedUrl) {
        navigating.go(navigating.id, processedUrl);
      }
    }
  }

  const handleInputChange = useCallback(
    (e) => {
      const newQuery = e.target.value;
      setQuery(newQuery);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (!newQuery.trim()) {
        latestQuery.current = '';
        setResults([]);
        return;
      }

      debounceRef.current = setTimeout(() => fetchResults(newQuery), 300);
    },
    [fetchResults],
  );

  const handleSearchPointerMove = useCallback((event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(bounds.width, event.clientX - bounds.left));
    const y = Math.max(0, Math.min(bounds.height, event.clientY - bounds.top));
    event.currentTarget.style.setProperty('--glow-x', `${x}px`);
    event.currentTarget.style.setProperty('--glow-y', `${y}px`);
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key !== 'Enter') return;
      const trimmed = query.trim();
      if (!trimmed) return;
      go(trimmed);
    },
    [query, go],
  );

  const handleResultClick = useCallback(
    (phrase) => {
      go(phrase);
    },
    [go],
  );

  useEffect(() => {
    return () => debounceRef.current && clearTimeout(debounceRef.current);
  }, []);

  const placeholder = useMemo(
    () => `Search ${options.engineName || 'Google'} or type URL`,
    [options.engineName],
  );

  const iconSrc = useMemo(
    () =>
      options.engineIcon ??
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Google_Favicon_2025.svg/120px-Google_Favicon_2025.svg.png',
    [options.engineIcon],
  );
  const selectedEngine =
    searchConfig.find(({ value }) => value.engine === options.engine) || searchConfig[0];

  return (
    <div
      className={clsx(
        !cls ? 'absolute w-full px-20 py-4 flex flex-col items-center mt-8 z-50' : cls,
      )}
      data-m={!cls && 'bounce-up'}
      data-m-duration={!cls && '0.8'}
    >
      {logo && <Logo options="w-[15.8rem] h-30" />}
      <div className="w-full max-w-[40.625rem] min-w-0">
      <div
        id="search-div"
        className={clsx(
          'flex items-center gap-3 pl-4 pr-4 w-full h-[3.41rem]',
          results.length ? 'rounded-t-[14px] rounded-b-none' : 'rounded-[14px]',
          results.length > 0 && 'has-results',
          theme.searchBarColor,
          theme[`theme-${options.theme || 'dark'}`],
        )}
        onPointerMove={cls === 'lumen-search-wrap' ? handleSearchPointerMove : undefined}
        onPointerEnter={cls === 'lumen-search-wrap' ? handleSearchPointerMove : undefined}
      >
        {iconSrc ? (
          <img src={iconSrc} className="w-5 h-5 shrink-0" alt="Search icon" loading="lazy" />
        ) : (
          <Earth size={22} />
        )}

        <input
          type="text"
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-hidden text-[16.5px] leading-[20px] placeholder:font-medium"
          autoComplete="off"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />

        <div className="lumen-search-engine">
          <select
            aria-label="Search engine"
            title="Search engine"
            value={selectedEngine.option}
            onChange={(event) => {
              const engine = searchConfig.find(({ option }) => option === event.target.value);
              if (engine) updateOption(engine.value);
            }}
          >
            {searchConfig.map((engine) => (
              <option key={engine.option} value={engine.option}>
                {engine.option}
              </option>
            ))}
          </select>
          <ChevronDown size={13} aria-hidden="true" />
        </div>
        <LucideSearch className="w-[1.08rem] h-[1.08rem] shrink-0" />
      </div>
      {results.length > 0 && (
        <div
          className={clsx(
            'mt-0 p-2 text-[14px] w-full rounded-b-[14px] space-y-1',
            theme.searchResultStyle,
            theme[`theme-${options.theme || 'dark'}`],
          )}
        >
          {results.map((result) => (
            <div
              key={result.phrase}
              className="rounded-[9px] w-full h-11 hover:bg-[#d4d4d418] cursor-pointer duration-100 ease-in px-3 pl-2.5 flex items-center"
              onClick={() => handleResultClick(result.phrase)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ marginRight: '12px' }}
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.3-4.3"></path>
              </svg>
              <span className="text-[15px]">{result.phrase}</span>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
});

export default SearchContainer;
