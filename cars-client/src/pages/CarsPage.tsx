import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import CarCard from '../components/CarCard'
import { deleteCar, getCars } from '../services/carService'
import { useAuthStore } from '../store/useAuthStore'
import { useCarUiStore } from '../store/useCarUiStore'
import { queryKeys } from '../queries/queryKeys'

export default function CarsPage() {
  const queryClient = useQueryClient()

  const {
    data: cars = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.cars,
    queryFn: ({ signal }) => getCars(signal),
  })

  const user = useAuthStore((state) => state.user)

  const searchTerm = useCarUiStore((state) => state.searchTerm)
  const setSearchTerm = useCarUiStore((state) => state.setSearchTerm)
  const showFavoritesOnly = useCarUiStore((state) => state.showFavoritesOnly)
  const setShowFavoritesOnly = useCarUiStore((state) => state.setShowFavoritesOnly)
  const favoriteCarIdsByUser = useCarUiStore((state) => state.favoriteCarIdsByUser)
  const removeFavorite = useCarUiStore((state) => state.removeFavorite)

  const favoriteCarIds = user ? (favoriteCarIdsByUser[user.id] ?? []) : []

  const deleteMutation = useMutation({
    mutationFn: deleteCar,
    onSuccess: (_data, deletedCarId) => {
      if (user) {
        removeFavorite(user.id, deletedCarId)
      }

      queryClient.invalidateQueries({
        queryKey: queryKeys.cars,
      })
    },
  })

  const normalizedSearch = searchTerm.trim().toLowerCase()

  const visibleCars = cars.filter((car) => {
    const matchesSearch =
      car.brand.toLowerCase().includes(normalizedSearch) ||
      car.model.toLowerCase().includes(normalizedSearch)

    const matchesFavorite = !showFavoritesOnly || favoriteCarIds.includes(car.id)

    return matchesSearch && matchesFavorite
  })

  function handleDelete(id: string) {
    const confirmed = window.confirm('Czy na pewno chcesz usunąć ten samochód?')

    if (!confirmed) {
      return
    }

    deleteMutation.mutate(id)
  }

  if (isPending) {
    return <p>Ładowanie samochodów...</p>
  }

  if (isError) {
    return (
      <section>
        <h1>Samochody</h1>
        <p className="alert alert-danger">{error.message}</p>
      </section>
    )
  }

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Samochody</h1>
        <Link className="btn btn-primary" to="/cars/new">
          Dodaj samochód
        </Link>
      </div>

      {deleteMutation.isError && (
        <p className="alert alert-danger">{deleteMutation.error.message}</p>
      )}

      <div className="row g-3 align-items-center mb-3">
        <div className="col-md-6">
          <input
            className="form-control"
            type="search"
            placeholder="Szukaj po marce lub modelu..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <div className="col-md-6">
          <div className="form-check">
            <input
              className="form-check-input"
              id="favorites-only"
              type="checkbox"
              checked={showFavoritesOnly}
              onChange={(event) => setShowFavoritesOnly(event.target.checked)}
            />
            <label className="form-check-label" htmlFor="favorites-only">
              Tylko ulubione
            </label>
          </div>
        </div>
      </div>

      <p className="text-body-secondary">
        Wyświetlono: {visibleCars.length} z {cars.length}
      </p>

      {visibleCars.length === 0 ? (
        <p className="alert alert-warning">Brak samochodów spełniających kryteria.</p>
      ) : (
        <div className="row g-3">
          {visibleCars.map((car) => (
            <div className="col-md-6 col-lg-4" key={car.id}>
              <CarCard
                car={car}
                onDelete={handleDelete}
                isDeleting={deleteMutation.isPending}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
