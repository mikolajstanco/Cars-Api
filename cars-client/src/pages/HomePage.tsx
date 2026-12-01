import { Link } from 'react-router'
import { useAuthStore } from '../store/useAuthStore'

export default function HomePage() {
  const user = useAuthStore((state) => state.user)

  return (
    <section className="card shadow-sm">
      <div className="card-body p-4">
        <h1 className="card-title">Cars Client</h1>
        <p className="card-text">Prosta aplikacja do przeglądania i zarządzania samochodami.</p>
        {user ? (
          <div className="d-flex flex-wrap gap-2">
            <Link className="btn btn-primary" to="/cars">Zobacz samochody</Link>
            <Link className="btn btn-secondary" to="/cars/new">Dodaj samochód</Link>
          </div>
        ) : (
          <div className="d-flex flex-wrap gap-2">
            <Link className="btn btn-primary" to="/login">Zaloguj się</Link>
            <Link className="btn btn-secondary" to="/register">Załóż konto</Link>
          </div>
        )}
      </div>
    </section>
  )
}
