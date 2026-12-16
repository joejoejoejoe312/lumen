import { useOptions } from '../utils/optionsContext';
import { Bookmark } from 'lucide-react';
import { memo, useCallback, useState } from 'react';
import clsx from 'clsx';
import BookmarksModal from './Bookmarks';

const Footer = memo(() => {
  const { options } = useOptions();
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);
  const handleAboutBlank = useCallback(() => {
    import('/src/utils/utils.js').then(({ openAboutBlankPopup }) => openAboutBlankPopup(true));
  }, []);
  return (
    <div
      className={clsx(
        'lumen-footer fixed bottom-0 flex items-center justify-end px-6 py-4',
        options.sidebarCollapsed && 'is-collapsed',
      )}
    >
      {' '}
      <div className="flex gap-2 items-center">
        {' '}
        <div
          className={clsx(
            'flex gap-1 items-center cursor-pointer',
            'hover:-translate-y-0.5 duration-200',
          )}
          onClick={handleAboutBlank}
        >
          {' '}
          about:blank{' '}
        </div>{' '}
        <span className="text-gray-500">•</span>{' '}
        <div
          className={clsx(
            'flex gap-1 items-center cursor-pointer',
            'hover:-translate-y-0.5 duration-200',
          )}
          onClick={() => setIsBookmarksOpen(true)}
        >
          {' '}
          <Bookmark className="w-4" /> Bookmarks{' '}
        </div>{' '}
      </div>{' '}
      <BookmarksModal isOpen={isBookmarksOpen} onClose={() => setIsBookmarksOpen(false)} />{' '}
    </div>
  );
});
Footer.displayName = 'Footer';
export default Footer;
