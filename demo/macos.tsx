import { type ReactNode, StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { highlight } from 'sugar-high';
import { DatePicker, DateRangePicker } from '../src/index.js';
import '../src/style.css';
import { now, week, later } from './data.js';
import './desktop.css';
import './macos.css';
import css from './macos.css?raw';

const LIGHTS = ['#ff5f57', '#febc2e', '#28c840'];

function Window({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="window">
      <header className="title-bar">
        {LIGHTS.map((color) => (
          <span key={color} className="light" style={{ background: color }} />
        ))}
        {title}
      </header>
      {children}
    </section>
  );
}

function App() {
  const [isDark, setIsDark] = useState(false);
  return (
    <div className={isDark ? 'desktop dark' : 'desktop'}>
      <nav className="menu-bar">
        <b>@vinhga/datepicker</b>
        <a href="./">Demo</a>
        <a href="./docs.html">Docs</a>
        <a href="https://github.com/vinhga/datepicker">GitHub</a>
        <button onClick={() => setIsDark(!isDark)}>{isDark ? 'Light' : 'Dark'}</button>
      </nav>
      <main className="windows">
        <Window title="Plan a Trip">
          <div className="fields">
            <div className="field">
              <label htmlFor="departure">Departure</label>
              <DatePicker id="departure" defaultValue={now} />
            </div>
            <div className="field">
              <label htmlFor="stay">Hotel stay</label>
              <DateRangePicker id="stay" defaultValue={week} />
            </div>
            <DatePicker isInline aria-label="Day trip" defaultValue={later(3)} />
          </div>
        </Window>
        <Window title="macos.css">
          <pre className="code" dangerouslySetInnerHTML={{ __html: highlight(css, { lang: 'css' }) }} />
        </Window>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
