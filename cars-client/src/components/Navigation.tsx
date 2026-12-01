import { NavLink, useNavigate } from 'react-router'
import { useAuthStore } from '../store/useAuthStore'
import { useCarUiStore } from '../store/useCarUiStore'

export default function Navigation() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const favoriteCount = useCarUiStore((state) =>
    user ? (state.favoriteCarIdsByUser[user.id] ?? []).length : 0,
  )

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar navbar-expand bg-dark" data-bs-theme="dark" aria-label="Główna nawigacja">
      <div className="container flex-wrap gap-2">
        <NavLink className="navbar-brand fw-bold" to="/">Cars Client</NavLink>
        <ul className="navbar-nav flex-wrap me-auto">
          <li className="nav-item">
            <NavLink className="nav-link" to="/" end>Strona główna</NavLink>
          </li>
          {user && (
            <>
              <li className="nav-item">
                <NavLink className="nav-link" to="/cars" end>Samochody</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/cars/new">Dodaj samochód</NavLink>
              </li>
            </>
          )}
          <li className="nav-item">
            <NavLink className="nav-link" to="/about">O aplikacji</NavLink>
          </li>
        </ul>
        {user ? (
          <div className="d-flex flex-wrap align-items-center gap-3">
            <span className="badge text-bg-warning">Ulubione: {favoriteCount}</span>
            <span className="navbar-text">{user.userName} ({user.roles.join(', ')})</span>
            <button type="button" className="btn btn-sm btn-outline-light" onClick={handleLogout}>
              Wyloguj
            </button>
          </div>
        ) : (
          <ul className="navbar-nav">
            <li className="nav-item">
              <NavLink className="nav-link" to="/login">Logowanie</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/register">Rejestracja</NavLink>
            </li>
          </ul>
        )}
      </div>
    </nav>
  )
}
