import { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { ThemeToggle } from './ThemeToggle.jsx';
import { useTheme } from '../ThemeContext.jsx';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { useAuth } from '../AuthContext.jsx';

export default function Layout() {
  const online = useOnlineStatus();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  return (
    <div className="app-container">
      <header>
        <h1>Менеджер задач</h1>
        <ThemeToggle />
        {user && (
          <div className="account">
            <span>Вы вошли как: {user.name}</span>
            <button type="button" onClick={handleLogout}>Выйти</button>
          </div>
        )}
      </header>

      {user && (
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
      )}

      {/* Строка со статусом сети */}
      <p className="muted">{online ? 'Онлайн' : 'Нет сети'}</p>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
