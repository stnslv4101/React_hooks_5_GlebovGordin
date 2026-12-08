import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './index.css';
import App from './App.jsx';
import { ThemeProvider } from './ThemeContext.jsx';
import { AuthProvider, useAuth } from './AuthContext.jsx';
import { TasksProvider } from './TasksContext.jsx';

function AppProviders() {
  const { user, loading } = useAuth();

  if (loading) return <p className="status">Проверяем сессию...</p>;

  return user ? (
    <TasksProvider><App /></TasksProvider>
  ) : (
    <App />
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppProviders />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
