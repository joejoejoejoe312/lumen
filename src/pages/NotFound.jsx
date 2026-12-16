import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import Nav from '../layouts/Nav';

const NotFound = () => {
  const loc = useLocation();
  const nav = useNavigate();
  const showError = loc.pathname.includes('ham/') || loc.pathname.includes('portal/k12/');

  useEffect(() => {
    if (showError) return;
    nav('/');
  }, [showError, nav]);

  if (showError) {
    return (
      <div className="lumen-page-frame">
        <Nav />
        <main className="lumen-page-content lumen-error-page">
          <div className="lumen-error-card">
            <h1>This page didn’t load.</h1>
            <p>Try refreshing, or return to the start page.</p>
            <div className="lumen-error-actions">
              <button type="button" onClick={() => location.reload()}>Refresh</button>
              <button type="button" onClick={() => nav('/')}>Go home</button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return null;
};

export default NotFound;
