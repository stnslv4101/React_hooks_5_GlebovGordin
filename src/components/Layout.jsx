import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router';
import { ThemeToggle } from './ThemeToggle.jsx';
import { useTheme } from '../ThemeContext.jsx';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';

export default function Layout() {
  const online = useOnlineStatus();
  const { theme } = useTheme();

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  return (
    <div className="app-container">
      <header>
        <h1>Менеджер задач</h1>
        <ThemeToggle />
      </header>

      <nav className="nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          Задачи
        </NavLink>
        <NavLink
          to="/about"
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          О приложении
        </NavLink>
      </nav>

      {/* Строка со статусом сети */}
      <p className="muted">{online ? 'Онлайн' : 'Нет сети'}</p>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
