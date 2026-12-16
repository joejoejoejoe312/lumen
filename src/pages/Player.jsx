import Nav from '../layouts/Nav';
import Breadcrumb from '../components/player/Breadcrumb';
import Loader from '../components/player/Loader';
import { useLocation, Navigate } from 'react-router-dom';
import { useOptions } from '/src/utils/optionsContext';

const Player = () => {
  const location = useLocation();
  const app = location.state?.app;
  const { options } = useOptions();

  //handling when directly nav to /docs/r/
  if (!app) {
    return <Navigate to="/docs" replace />;
  }

  return (
    <div className="lumen-page-frame flex h-screen overflow-hidden">
      <Nav />
      <main className="lumen-player-page lumen-page-content flex flex-col gap-3 overflow-hidden">
        <Breadcrumb theme={options.theme} name={app.appName} />
        <Loader theme={options.theme} app={app} />
      </main>
    </div>
  );
};

export default Player;
