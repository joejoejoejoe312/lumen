import theming from '/src/styles/theming.module.css';
import clsx from 'clsx';
import { useOptions } from '/src/utils/optionsContext';

const InfoCard = ({ app, theme }) => {
  const { options } = useOptions();
  const shrinkHeader = options.shrinkHeader ?? false;

  return (
    <div
      className={clsx(
        'lumen-player-info flex w-full items-center rounded-xl overflow-hidden',
        shrinkHeader ? 'h-8 px-2' : 'h-13 p-2.5 py-7',
        theming[`theme-${theme || 'dark'}`],
      )}
    >
      <img
        src={app?.icon}
        alt=""
        className={clsx('rounded-md object-cover', shrinkHeader ? 'w-8 h-8' : 'w-12 h-12')} 
      />
      <div 
        className={clsx(
          'lumen-player-info-copy ml-4 flex min-w-0',
          shrinkHeader ? 'flex-row items-center gap-2 overflow-hidden whitespace-nowrap' : 'flex-col gap-1'
        )}
      >
        <p className="font-bold whitespace-nowrap">{app?.appName || 'Unknown App'}</p>
        <span className={clsx('text-ellipsis min-w-0', shrinkHeader && 'overflow-hidden truncate opacity-80 text-sm')}>
          {app?.desc || 'No description available.'}
        </span>
      </div>
    </div>
  );
};

export default InfoCard;
