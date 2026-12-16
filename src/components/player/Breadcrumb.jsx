import { Gamepad2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import theming from '/src/styles/theming.module.css';
import clsx from 'clsx';

const Breadcrumb = ({ theme, name }) => {
  const nav = useNavigate();
  // assuming you're coming from the gms page
  return (
    <div
      className={clsx(
        'lumen-player-breadcrumb flex h-9 w-fit max-w-full px-3 items-center gap-1.5 rounded-md',
        theming.appItemColor,
        theming[`theme-${theme || 'dark'}`],
      )}
    >
      <Gamepad2 size="16" /> &nbsp;
      <span className="hover:underline cursor-pointer" onClick={() => nav('/docs')}>
        Games
      </span>
      <span className="mx-1">&gt;</span>
      <span className="truncate">{name}</span>
    </div>
  );
};

export default Breadcrumb;
