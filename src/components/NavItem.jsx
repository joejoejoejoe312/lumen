import { useLocation } from 'react-router-dom';
import { useOptions } from '/src/utils/optionsContext';
import clsx from 'clsx';
import { preload } from '/src/utils/preload';
import { memo } from 'react';

const NavItem = ({ items }) => {
  const loc = useLocation();
  const { options } = useOptions();
  const active = options.navItemActive || '#c1d4f1';
  const scale = Number(options.navScale || 1);

  return (
    <>
      {items.map((item) => {
        const Icon = item.type;
        const isActive =
          loc.pathname === item.route ||
          (item.route !== '/' && loc.pathname.startsWith(`${item.route}/`));

        return (
          <button
            type="button"
            key={item.id}
            className={clsx('lumen-nav-item', isActive && 'is-active')}
            style={{
              '--nav-scale': scale,
              '--active-nav-color': active,
            }}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.name}
            title={item.name}
            onClick={item.onClick}
            onMouseEnter={() => preload(item.route)}
            onFocus={() => preload(item.route)}
          >
            {Icon && (
              <Icon
                color={loc.pathname == item.route ? active : undefined}
                size={Math.round(item.size * scale)}
              />
            )}
            <span className="lumen-nav-label">{item.name}</span>
          </button>
        );
      })}
    </>
  );
};

export default memo(NavItem);
