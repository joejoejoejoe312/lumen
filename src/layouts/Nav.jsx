import { useNavigate } from 'react-router-dom';
import NavItem from '../components/NavItem';
import { House, LayoutGrid, Gamepad2, Cog, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useOptions } from '/src/utils/optionsContext';
import nav from '../styles/nav.module.css';
import theme from '../styles/theming.module.css';
import clsx from 'clsx';
import Logo from '../components/Logo';
import pkg from '../../package.json';
import { memo, useCallback, useMemo } from 'react';

const version = pkg.version;
const itemSize = 16;

const navItems = [
  { name: 'Home', id: 'btn-home', type: House, route: '/' },
  { name: 'Apps', id: 'btn-a', type: LayoutGrid, route: '/materials' },
  { name: 'Games', id: 'btn-g', type: Gamepad2, route: '/docs' },
  { name: 'Settings', id: 'btn-s', type: Cog, route: '/settings' },
];

const Nav = memo(() => {
  const navigate = useNavigate();
  const { options, updateOption } = useOptions();
  const scale = Number(options.navScale || 1);
  const collapsed = Boolean(options.sidebarCollapsed);

  const handleLogoClick = useCallback(() => navigate('/'), [navigate]);

  const items = useMemo(
    () =>
      navItems.map((item) => ({
        ...item,
        size: itemSize,
        onClick: () => navigate(item.route),
      })),
    [navigate],
  );

  return (
    <aside
      className={clsx(
        nav.nav,
        theme['nav-backgroundColor'],
        theme[`theme-${options.theme || 'dark'}`],
        'lumen-nav z-50',
        collapsed && 'is-collapsed',
      )}
    >
      <div className="lumen-nav-brand">
        <Logo action={handleLogoClick} scale={scale} />
        <span className="lumen-version">v{version}</span>
        <button
          type="button"
          className="lumen-nav-toggle"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => updateOption({ sidebarCollapsed: !collapsed })}
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>
      <nav className="lumen-nav-links" aria-label="Main navigation" style={{ '--nav-scale': scale }}>
        <NavItem items={items} />
      </nav>
    </aside>
  );
});

Nav.displayName = 'Nav';
export default Nav;
