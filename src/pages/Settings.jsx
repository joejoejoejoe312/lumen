import clsx from 'clsx';
import { createElement, useState, useMemo, useEffect } from 'react';
import Nav from '../layouts/Nav';
import { Search, HatGlasses, Palette, Globe, Wrench } from 'lucide-react';
import { useOptions } from '/src/utils/optionsContext';
import RenderSetting from '../components/Settings';

let asyncConfs = [];
const baseConfigs = [
  {
    name: 'Privacy',
    icon: HatGlasses,
    description: 'Tab title and panic shortcut.',
    keywords: ['title', 'cloak', 'cloaking', 'tab cloak', 'about', 'about:blank', 'blank'],
    key: 'privacyConfig',
  },
  {
    name: 'Customize',
    icon: Palette,
    description: 'Theme, background, and layout.',
    keywords: [
      'theme',
      'color',
      'appearance',
      'ui',
      'interface',
      'games',
      'pages',
      'apps',
      'scale',
      'nav',
      'navigation bar',
      'nav bar',
      'navbar',
      'size',
      'donate',
      'donation',
      'tabs bar',
      'tab bar',
    ],
    key: 'customizeConfig',
  },
  {
    name: 'Browsing',
    icon: Globe,
    description: 'Search engine and tabs.',
    keywords: ['tabs', 'tab', 'type', 'search engine',],
    key: 'browsingConfig',
  },
  {
    name: 'Advanced',
    icon: Wrench,
    description: 'Cache, proxy, and diagnostics.',
    keywords: [
      'wisp',
      'type',
      'bare',
      'leave confirm',
      'debug',
      'reset instance',
      'experimental',
      'inspect',
      'clear cache',
    ],
    key: 'advancedConfig',
  },
];

const Settings = () => {
  const { options, updateOption } = useOptions();
  const [q, setQ] = useState('');
  const [content, setContent] = useState('Privacy');

  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let m = true;
    import('/src/data/settings.js').then((mod) => {
      if (!m) return;
      asyncConfs = baseConfigs.map((c) => ({ ...c, fn: mod[c.key] }));
      setLoaded(true);
    });
    return () => {
      m = false;
    };
  }, []);

  const settings = useMemo(
    () =>
      loaded
        ? asyncConfs.map(({ fn, ...c }) => ({
            ...c,
            items: Object.values(fn({ options, updateOption })).map(({ name, desc }) => ({
              name,
              desc,
            })),
          }))
        : [],
    [options, updateOption, loaded],
  );

  const fq = q.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      !fq
        ? settings
        : settings.filter(
            ({ name, keywords, items }) =>
              name.toLowerCase().includes(fq) ||
              keywords.some((kw) => kw.toLowerCase().includes(fq)) ||
              items.some((item) => `${item.name} ${item.desc}`.toLowerCase().includes(fq)),
          ),
    [settings, fq],
  );

  const matchCount = useMemo(
    () =>
      settings.reduce(
        (count, section) =>
          count +
          section.items.filter((item) =>
            `${item.name} ${item.desc}`.toLowerCase().includes(fq),
          ).length,
        0,
      ),
    [settings, fq],
  );
  const activeSection = fq
    ? filtered.find(({ name }) => name === content) || filtered[0]
    : settings.find(({ name }) => name === content);

  return (
    <div className="lumen-settings-page flex h-screen overflow-hidden">
      <Nav />
      <div className="lumen-settings-workspace">
        <header className="lumen-settings-header">
          <h1>Settings</h1>
          <label
            className="lumen-setting-filter"
            style={{ '--settings-search-bg': options.settingsSearchBar || '#141916' }}
          >
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Find a setting"
              aria-label="Find a setting"
              value={q}
              onChange={(event) => setQ(event.target.value)}
            />
            {fq && <span>{matchCount} found</span>}
          </label>
        </header>

        <div className="lumen-settings-layout">
          <nav className="lumen-settings-sidebar" aria-label="Settings sections">
            {filtered.map(({ name, icon, description }) => {
              const active = activeSection?.name === name;
              return (
                <button
                  type="button"
                  key={name}
                  className={clsx('lumen-settings-section', active && 'is-active')}
                  onClick={() => setContent(name)}
                  aria-current={active ? 'page' : undefined}
                >
                  {createElement(icon, { size: 18, 'aria-hidden': true })}
                  <span>
                    <strong>{name}</strong>
                    <small>{description}</small>
                  </span>
                </button>
              );
            })}
          </nav>

          <main className="lumen-settings-main">
            {loaded && activeSection ? (
              <RenderSetting setting={activeSection.name} query={fq} />
            ) : loaded ? (
              <div className="lumen-settings-empty">
                <h2>No settings found</h2>
                <p>Try a different search term.</p>
              </div>
            ) : (
              <div className="lumen-settings-loading">Loading settings…</div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Settings;
