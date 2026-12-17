import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth.js';

export function Layout() {
  const user = useAuth((state) => state.user);
  const logout = useAuth((state) => state.logout);
  const navigate = useNavigate();

  return (
    <div className="layout">
      <header className="header">
        <span className="header__title">ITBook · Бронирование аудиторий</span>
        <span className="header__user">{user?.email}</span>
        <button type="button" className="header__logout" onClick={() => { logout(); navigate('/login'); }}>
          Выйти
        </button>
      </header>
      <div className="layout__body">
        <nav className="sidebar" aria-label="Разделы ITBook">
          <NavLink to="/" end>Аудитории</NavLink>
          <NavLink to="/my">Мои брони</NavLink>
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/rooms">Управление аудиториями</NavLink>
              <NavLink to="/admin/bookings">Все брони</NavLink>
            </>
          )}
        </nav>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
