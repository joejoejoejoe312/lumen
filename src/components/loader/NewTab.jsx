import Search from '../SearchContainer';
import QuickLinks from '../QuickLinks';
import Logo from '../Logo';

import { process } from '/src/utils/hooks/loader/utils';

const NewTab = ({ id, updateFn, options = {} }) => {
  const navigating = {
    id: id,
    go: updateFn,
    process: (input) => process(input, false, options.prType || 'auto', options.engine || undefined),
  };
  return (
    <div className="lumen-newtab">
      <div className="lumen-newtab-content">
        <Logo options="lumen-newtab-logo" />
        <Search nav={false} logo={false} cls="lumen-newtab-search" navigating={navigating} />
        <QuickLinks cls="lumen-newtab-links" nav={false} navigating={navigating} />
      </div>
    </div>
  );
};

export default NewTab;
