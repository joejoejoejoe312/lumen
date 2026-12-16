import { memo, useMemo } from 'react';

const Logo = memo(({ options, action, width, height, scale }) => {
  const isLarge = Boolean(options);
  const style = useMemo(() => ({
    ...(width && { width }),
    ...(height && { height }),
    ...(scale && { '--brand-scale': scale }),
  }), [width, height, scale]);

  return (
    <div
      className={`lumen-brand ${isLarge ? 'lumen-brand-large' : ''} ${action ? 'lumen-brand-clickable' : ''} ${options || ''}`}
      id="btn-logo"
      onClick={action}
      onKeyDown={(event) => {
        if (action && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          action();
        }
      }}
      style={style}
      role={action ? 'button' : undefined}
      tabIndex={action ? 0 : undefined}
      aria-label="Lumen"
    >
      <svg className="lumen-mark" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.5a7.25 7.25 0 0 0-4.66 12.8c1.28 1.09 2.14 2.42 2.36 4.2h4.6c.22-1.78 1.08-3.11 2.36-4.2A7.25 7.25 0 0 0 12 2.5Z" />
        <rect x="9" y="19.3" width="6" height="1.5" rx=".75" />
        <path d="M10 21.3h4v.4a1.6 1.6 0 0 1-1.6 1.6h-.8a1.6 1.6 0 0 1-1.6-1.6z" />
      </svg>
      <span className="lumen-word">Lumen</span>
    </div>
  );
});

Logo.displayName = 'Logo';
export default Logo;
