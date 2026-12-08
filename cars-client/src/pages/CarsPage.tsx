import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import CarCard from '../components/CarCard'
import { bodyTypes, fuelTypes } from '../models/Car'
import type { CarQuery } from '../models/CarQuery'
import { deleteCar, getCars, getFeatures } from '../services/carService'
import { queryKeys } from '../queries/queryKeys'
import { useAuthStore } from '../store/useAuthStore'
import { useCarUiStore } from '../store/useCarUiStore'

function setOrDelete(params: URLSearchParams, key: string, value: string) {
  if (value) {
    params.set(key, value)
  } else {
    params.delete(key)
  }
}

export default function CarsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query: CarQuery = {
    search: searchParams.get('search') ?? '',
    fuelType: searchParams.get('fuelType') ?? '',
    bodyType: searchParams.get('bodyType') ?? '',
    featureIds: searchParams.getAll('featureIds'),
    sortBy: searchParams.get('sortBy') ?? 'brand',
    sortDirection: searchParams.get('sortDirection') ?? 'asc',
    pageNumber: Number(searchParams.get('pageNumber') ?? 1),
    pageSize: Number(searchParams.get('pageSize') ?? 10),
  }

  const queryClient = useQueryClient()

  const {
    data,
    isPending,
    isError,
    error,
    isFetching,
    isPlaceholderData,
  } = useQuery({
    queryKey: queryKeys.cars(query),
    queryFn: ({ signal }) => getCars(query, signal),
    placeholderData: keepPreviousData,
  })

  const { data: features = [] } = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getFeatures(signal),
  })

  const cars = data?.items ?? []
  const totalPages = data?.totalPages ?? 1

  const user = useAuthStore((state) => state.user)

  const showFavoritesOnly = useCarUiStore((state) => state.showFavoritesOnly)
  const setShowFavoritesOnly = useCarUiStore((state) => state.setShowFavoritesOnly)
  const favoriteCarIdsByUser = useCarUiStore((state) => state.favoriteCarIdsByUser)
  const removeFavorite = useCarUiStore((state) => state.removeFavorite)

  const favoriteCarIds = user ? (favoriteCarIdsByUser[user.id] ?? []) : []

  const visibleCars = showFavoritesOnly
    ? cars.filter((car) => favoriteCarIds.includes(car.id))
    : cars

  function updateQueryParams(changes: Partial<CarQuery>) {
    const next = new URLSearchParams(searchParams)
    const updated = { ...query, ...changes }

    setOrDelete(next, 'search', updated.search)
    setOrDelete(next, 'fuelType', updated.fuelType)
    setOrDelete(next, 'bodyType', updated.bodyType)
    setOrDelete(next, 'sortBy', updated.sortBy)
    setOrDelete(next, 'sortDirection', updated.sortDirection)

    next.set('pageNumber', String(updated.pageNumber))
    next.set('pageSize', String(updated.pageSize))

    next.delete('featureIds')

    for (const featureId of updated.featureIds) {
      next.append('featureIds', featureId)
    }

    setSearchParams(next)
  }

  const deleteMutation = useMutation({
    mutationFn: deleteCar,
    onSuccess: (_data, deletedCarId) => {
      if (user) {
        removeFavorite(user.id, deletedCarId)
      }

      queryClient.invalidateQueries({
        queryKey: ['cars'],
      })
    },
  })

  function handleDelete(id: string) {
    const confirmed = window.confirm('Czy na pewno chcesz usunąć ten samochód?')

    if (!confirmed) {
      return
    }

    deleteMutation.mutate(id)
  }

  function toggleFeatureFilter(featureId: string) {
    const selected = query.featureIds.includes(featureId)

    const nextFeatureIds = selected
      ? query.featureIds.filter((id) => id !== featureId)
      : [...query.featureIds, featureId]

    updateQueryParams({ featureIds: nextFeatureIds, pageNumber: 1 })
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

      <div className="card p-3 mb-3">
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label" htmlFor="car-search">
              Szukaj
            </label>
            <input
              className="form-control"
              id="car-search"
              type="search"
              placeholder="Marka lub model..."
              value={query.search}
              onChange={(event) => updateQueryParams({ search: event.target.value, pageNumber: 1 })}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label" htmlFor="car-fuel-type">
              Paliwo
            </label>
            <select
              className="form-select"
              id="car-fuel-type"
              value={query.fuelType}
              onChange={(event) => updateQueryParams({ fuelType: event.target.value, pageNumber: 1 })}
            >
              <option value="">Wszystkie</option>
              {fuelTypes.map((name, index) => (
                <option key={name} value={String(index)}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label" htmlFor="car-body-type">
              Nadwozie
            </label>
            <select
              className="form-select"
              id="car-body-type"
              value={query.bodyType}
              onChange={(event) => updateQueryParams({ bodyType: event.target.value, pageNumber: 1 })}
            >
              <option value="">Wszystkie</option>
              {bodyTypes.map((name, index) => (
                <option key={name} value={String(index)}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label" htmlFor="car-sort-by">
              Sortuj po
            </label>
            <select
              className="form-select"
              id="car-sort-by"
              value={query.sortBy}
              onChange={(event) => updateQueryParams({ sortBy: event.target.value, pageNumber: 1 })}
            >
              <option value="brand">Marka</option>
              <option value="model">Model</option>
              <option value="productionDate">Data produkcji</option>
              <option value="averageFuelConsumption">Spalanie</option>
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label" htmlFor="car-sort-direction">
              Kierunek
            </label>
            <select
              className="form-select"
              id="car-sort-direction"
              value={query.sortDirection}
              onChange={(event) => updateQueryParams({ sortDirection: event.target.value, pageNumber: 1 })}
            >
              <option value="asc">Rosnąco</option>
              <option value="desc">Malejąco</option>
            </select>
          </div>
        </div>

        <div className="mt-3">
          <span className="form-label d-block">Wyposażenie</span>
          <div>
            {features.map((feature) => (
              <label className="form-check form-check-inline" key={feature.id}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={query.featureIds.includes(feature.id)}
                  onChange={() => toggleFeatureFilter(feature.id)}
                />
                <span className="form-check-label">{feature.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <label className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              checked={showFavoritesOnly}
              onChange={(event) => setShowFavoritesOnly(event.target.checked)}
            />
            <span className="form-check-label">Tylko ulubione</span>
          </label>
        </div>
      </div>

      {isFetching && <p className="text-body-secondary">Odświeżanie danych...</p>}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className="mb-0">Wyników: {data?.totalCount ?? 0}</p>

        <div className="d-flex align-items-center gap-2">
          <label htmlFor="car-page-size">Na stronie:</label>
          <select
            className="form-select"
            id="car-page-size"
            style={{ width: 'auto' }}
            value={query.pageSize}
            onChange={(event) => updateQueryParams({ pageSize: Number(event.target.value), pageNumber: 1 })}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
          </select>
        </div>
      </div>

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

      <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
        <button
          className="btn btn-outline-primary"
          type="button"
          disabled={query.pageNumber <= 1 || isPlaceholderData}
          onClick={() => updateQueryParams({ pageNumber: query.pageNumber - 1 })}
        >
          Poprzednia
        </button>

        <span>
          Strona {data?.pageNumber ?? query.pageNumber} z {totalPages}
        </span>

        <button
          className="btn btn-outline-primary"
          type="button"
          disabled={query.pageNumber >= totalPages || isPlaceholderData}
          onClick={() => updateQueryParams({ pageNumber: query.pageNumber + 1 })}
        >
          Następna
        </button>
      </div>
    </section>
  )
}
