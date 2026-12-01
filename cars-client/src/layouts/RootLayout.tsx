import { Outlet } from 'react-router'
import Navigation from '../components/Navigation'

export default function RootLayout() {
  return (
    <>
      <header>
        <Navigation />
      </header>
      <main className="container py-4">
        <Outlet />
      </main>
    </>
  )
}
