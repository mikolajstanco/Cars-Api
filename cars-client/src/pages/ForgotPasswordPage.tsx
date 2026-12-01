import { useState, type ChangeEvent, type SyntheticEvent } from 'react'
import { Link } from 'react-router'
import { forgotPassword } from '../services/authService'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value)
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      setIsSubmitting(true)
      setError(null)
      setMessage(await forgotPassword(email))
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Nie udało się wysłać wiadomości.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="card shadow-sm mx-auto auth-card">
      <div className="card-body p-4">
        <h1 className="h3 mb-3">Nie pamiętasz hasła?</h1>
        <p>Podaj adres e-mail powiązany z kontem. Wyślemy na niego link do ustawienia nowego hasła.</p>
        {message && <p className="alert alert-success">{message}</p>}
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="email">E-mail</label>
            <input id="email" className="form-control" type="email" autoComplete="email" value={email} onChange={handleEmailChange} required />
          </div>
          <button className="btn btn-primary w-100" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Wysyłanie...' : 'Wyślij link'}
          </button>
        </form>
        <p className="mt-3 mb-0"><Link to="/login">Wróć do logowania</Link></p>
      </div>
    </section>
  )
}
