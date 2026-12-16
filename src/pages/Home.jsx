import Nav from '../layouts/Nav';
import Search from '../components/SearchContainer';
import Footer from '../components/Footer';
import QuickLinks from '../components/QuickLinks';
import { memo, useEffect, useState } from 'react';

const backgroundParticles = [
  { left: '4%', delay: '-13s', duration: '19s', size: '2px', sway: '8px', swayBack: '-8px' },
  { left: '10%', delay: '-21s', duration: '23s', size: '2.5px', sway: '-10px', swayBack: '10px' },
  { left: '16%', delay: '-5s', duration: '17s', size: '2px', sway: '7px', swayBack: '-7px' },
  { left: '22%', delay: '-15s', duration: '20s', size: '2.8px', sway: '-9px', swayBack: '9px' },
  { left: '28%', delay: '-9s', duration: '18s', size: '2px', sway: '10px', swayBack: '-10px' },
  { left: '34%', delay: '-24s', duration: '25s', size: '2.5px', sway: '-8px', swayBack: '8px' },
  { left: '40%', delay: '-4s', duration: '16s', size: '2.8px', sway: '7px', swayBack: '-7px' },
  { left: '46%', delay: '-18s', duration: '22s', size: '2px', sway: '-11px', swayBack: '11px' },
  { left: '52%', delay: '-11s', duration: '19s', size: '3px', sway: '8px', swayBack: '-8px' },
  { left: '58%', delay: '-7s', duration: '17s', size: '2.2px', sway: '-9px', swayBack: '9px' },
  { left: '64%', delay: '-22s', duration: '24s', size: '2.6px', sway: '8px', swayBack: '-8px' },
  { left: '70%', delay: '-13s', duration: '20s', size: '2px', sway: '-10px', swayBack: '10px' },
  { left: '76%', delay: '-3s', duration: '16s', size: '2.5px', sway: '7px', swayBack: '-7px' },
  { left: '82%', delay: '-19s', duration: '23s', size: '3px', sway: '-8px', swayBack: '8px' },
  { left: '88%', delay: '-8s', duration: '18s', size: '2px', sway: '10px', swayBack: '-10px' },
  { left: '94%', delay: '-16s', duration: '21s', size: '2.4px', sway: '-9px', swayBack: '9px' },
  { left: '98%', delay: '-6s', duration: '17s', size: '2.8px', sway: '7px', swayBack: '-7px' },
];

const Home = memo(() => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const hour = now.getHours();
  const greeting =
    hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const date = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const time = now.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="lumen-home-shell">
      <Nav />
      <div className="lumen-home-content">
        <div className="lumen-home-particles" aria-hidden="true">
          {backgroundParticles.map((particle) => (
            <span
              className="lumen-home-particle"
              key={particle.left}
              style={{
                left: particle.left,
                width: particle.size,
                height: particle.size,
                '--particle-delay': particle.delay,
                '--particle-duration': particle.duration,
                '--particle-sway': particle.sway,
                '--particle-sway-back': particle.swayBack,
              }}
            />
          ))}
        </div>
        <main className="lumen-home-main">
          <section className="lumen-home-center" aria-label="Lumen start page">
            <h1 className="lumen-home-wordmark">Lumen</h1>
            <p className="lumen-home-subtitle">
              <span className="lumen-home-greeting">{greeting}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={now.toISOString()}>{date} · {time}</time>
            </p>
            <div className="lumen-home-search-panel">
              <Search logo={false} cls="lumen-search-wrap" />
            </div>
            <QuickLinks cls="lumen-links" />
          </section>
        </main>
      </div>
      <Footer />
    </div>
  );
});

Home.displayName = 'Home';
export default Home;
