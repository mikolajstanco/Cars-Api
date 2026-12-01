import { useState, type ChangeEvent, type SyntheticEvent } from 'react'
import { Link } from 'react-router'
import type { RegisterData } from '../models/Auth'
import { register } from '../services/authService'

const emptyForm: RegisterData & { confirmPassword: string } = {
  userName: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function RegisterPage() {
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    if (form.password !== form.confirmPassword) {
      setError('Hasła nie są identyczne.')
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      const result = await register({
        userName: form.userName,
        email: form.email,
        password: form.password,
      })
      setMessage(result)
      setForm(emptyForm)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Nie udało się utworzyć konta.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (message) {
    return (
      <section className="card shadow-sm mx-auto auth-card">
        <div className="card-body p-4">
          <h1 className="h3 mb-3">Rejestracja</h1>
          <p className="alert alert-success">{message}</p>
          <Link className="btn btn-primary" to="/login">Przejdź do logowania</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="card shadow-sm mx-auto auth-card">
      <div className="card-body p-4">
        <h1 className="h3 mb-3">Rejestracja</h1>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="userName">Nazwa użytkownika</label>
            <input id="userName" className="form-control" name="userName" autoComplete="username" value={form.userName} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="email">E-mail</label>
            <input id="email" className="form-control" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="password">Hasło</label>
            <input id="password" className="form-control" name="password" type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="confirmPassword">Powtórz hasło</label>
            <input id="confirmPassword" className="form-control" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} value={form.confirmPassword} onChange={handleChange} required />
            <div className="form-text">Hasło musi mieć co najmniej 8 znaków, w tym wielką i małą literę oraz cyfrę.</div>
          </div>
          <button className="btn btn-primary w-100" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Rejestrowanie...' : 'Zarejestruj'}
          </button>
        </form>
        <p className="mt-3 mb-0">Masz już konto? <Link to="/login">Zaloguj się</Link></p>
      </div>
    </section>
  )
}
