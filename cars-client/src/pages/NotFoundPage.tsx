import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="card shadow-sm">
      <div className="card-body p-4">
        <h1 className="card-title">Nie znaleziono strony</h1>
        <p>Podany adres nie istnieje.</p>
        <Link className="btn btn-primary" to="/">Wróć na stronę główną</Link>
      </div>
    </section>
  )
}
