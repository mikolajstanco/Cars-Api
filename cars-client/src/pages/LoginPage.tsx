import { useState, type ChangeEvent, type SyntheticEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { login } from '../services/authService'
import { useAuthStore } from '../store/useAuthStore'

export default function LoginPage() {
  const navigate = useNavigate()
  const setUser = useAuthStore((state) => state.setUser)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value)
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value)
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      setIsSubmitting(true)
      setError(null)
      const user = await login({ email, password })
      setUser(user)
      navigate('/cars')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Nie udało się zalogować.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="card shadow-sm mx-auto auth-card">
      <div className="card-body p-4">
        <h1 className="h3 mb-3">Logowanie</h1>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="email">E-mail</label>
            <input id="email" className="form-control" type="email" autoComplete="email" value={email} onChange={handleEmailChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="password">Hasło</label>
            <input id="password" className="form-control" type="password" autoComplete="current-password" value={password} onChange={handlePasswordChange} required />
          </div>
          <button className="btn btn-primary w-100" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Logowanie...' : 'Zaloguj'}
          </button>
        </form>
        <p className="mt-3 mb-1"><Link to="/forgot-password">Nie pamiętasz hasła?</Link></p>
        <p className="mb-0">Nie masz konta? <Link to="/register">Zarejestruj się</Link></p>
      </div>
    </section>
  )
}
