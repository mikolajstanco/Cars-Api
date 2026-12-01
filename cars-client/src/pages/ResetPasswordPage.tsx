import { useState, type ChangeEvent, type SyntheticEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { resetPassword } from '../services/authService'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email')
  const token = searchParams.get('token')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setNewPassword(event.target.value)
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!email || !token) return

    try {
      setIsSubmitting(true)
      setError(null)
      setMessage(await resetPassword(email, token, newPassword))
      setNewPassword('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Nie udało się zmienić hasła.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!email || !token) {
    return (
      <section className="card shadow-sm mx-auto auth-card">
        <div className="card-body p-4">
          <h1 className="h3 mb-3">Nieprawidłowy link</h1>
          <Link className="btn btn-primary" to="/login">Wróć do logowania</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="card shadow-sm mx-auto auth-card">
      <div className="card-body p-4">
        <h1 className="h3 mb-3">Ustaw nowe hasło</h1>
        {message && (
          <p className="alert alert-success">
            {message} <Link to="/login">Zaloguj się</Link>
          </p>
        )}
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="newPassword">Nowe hasło</label>
            <input id="newPassword" className="form-control" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={handlePasswordChange} required />
          </div>
          <button className="btn btn-primary w-100" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Zapisywanie...' : 'Zmień hasło'}
          </button>
        </form>
      </div>
    </section>
  )
}
