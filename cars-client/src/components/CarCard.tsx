import { Link } from 'react-router'
import type { Car } from '../models/Car'
import { useAuthStore } from '../store/useAuthStore'
import { useCarUiStore } from '../store/useCarUiStore'

type Props = {
  car: Car
  onDelete: (id: string) => void
  isDeleting?: boolean
}

export default function CarCard({ car, onDelete, isDeleting = false }: Props) {
  const user = useAuthStore((state) => state.user)
  const favoriteCarIdsByUser = useCarUiStore((state) => state.favoriteCarIdsByUser)
  const toggleFavorite = useCarUiStore((state) => state.toggleFavorite)
  const favoriteCarIds = user ? (favoriteCarIdsByUser[user.id] ?? []) : []
  const isFavorite = favoriteCarIds.includes(car.id)
  const isAdmin = user?.roles.includes('Admin') ?? false
  const mainPhoto = car.photos.find((photo) => photo.isMain) ?? car.photos[0]

  return (
    <article className="card h-100 shadow-sm">
      {mainPhoto ? (
        <img
          className="card-img-top car-card-img"
          src={mainPhoto.url}
          alt={`${car.brand} ${car.model}`}
        />
      ) : (
        <div className="card-img-top car-card-img d-flex align-items-center justify-content-center bg-body-tertiary text-body-secondary">
          Brak zdjęcia
        </div>
      )}
      <div className="card-body d-flex flex-column">
        <h2 className="card-title h5">
          {car.brand} {car.model}
        </h2>
        <p className="card-text text-body-secondary">
          Data produkcji: {car.productionDate ? car.productionDate.substring(0, 10) : 'brak danych'}
        </p>
        <div className="d-flex flex-wrap gap-2 mt-auto">
          <Link className="btn btn-sm btn-outline-primary" to={`/cars/${car.id}`}>
            Szczegóły
          </Link>
          <Link className="btn btn-sm btn-outline-secondary" to={`/cars/${car.id}/edit`}>
            Edytuj
          </Link>
          {user && (
            <button
              type="button"
              className={isFavorite ? 'btn btn-sm btn-warning' : 'btn btn-sm btn-outline-warning'}
              onClick={() => toggleFavorite(user.id, car.id)}
            >
              {isFavorite ? 'Ulubiony' : 'Ulubione'}
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              className="btn btn-sm btn-danger"
              disabled={isDeleting}
              onClick={() => onDelete(car.id)}
            >
              Usuń
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
