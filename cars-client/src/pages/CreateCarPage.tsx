import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import type { CarFormValues } from '../models/CarFormValues'
import { bodyTypes, fuelTypes } from '../models/Car'
import { createCar, getFeatures } from '../services/carService'
import { queryKeys } from '../queries/queryKeys'

export default function CreateCarPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CarFormValues>({
    defaultValues: {
      brand: '',
      model: '',
      doorsNumber: 5,
      luggageCapacity: 400,
      engineCapacity: 1600,
      fuelType: 0,
      productionDate: '',
      averageFuelConsumption: 6.5,
      bodyType: 0,
      featureIds: [],
    },
  })

  const {
    data: features = [],
    isPending: areFeaturesPending,
    isError: areFeaturesError,
    error: featuresError,
  } = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getFeatures(signal),
  })

  const createMutation = useMutation({
    mutationFn: createCar,
    onSuccess: (createdCar) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cars,
      })

      navigate(`/cars/${createdCar.id}`)
    },
  })

  function onSubmit(values: CarFormValues) {
    createMutation.mutate(values)
  }

  return (
    <section>
      <h1 className="mb-4">Dodaj samochód</h1>

      {createMutation.isError && (
        <p className="alert alert-danger">{createMutation.error.message}</p>
      )}

      <form className="card p-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label" htmlFor="brand">Marka</label>
            <input
              id="brand"
              className="form-control"
              {...register('brand', {
                required: 'Marka jest wymagana',
                minLength: {
                  value: 2,
                  message: 'Marka musi mieć co najmniej 2 znaki',
                },
              })}
            />
            {errors.brand && <div className="text-danger">{errors.brand.message}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="model">Model</label>
            <input
              id="model"
              className="form-control"
              {...register('model', {
                required: 'Model jest wymagany',
              })}
            />
            {errors.model && <div className="text-danger">{errors.model.message}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="doorsNumber">Liczba drzwi</label>
            <input
              id="doorsNumber"
              className="form-control"
              type="number"
              {...register('doorsNumber', {
                valueAsNumber: true,
                required: 'Podaj liczbę drzwi',
                min: {
                  value: 2,
                  message: 'Minimum 2 drzwi',
                },
                max: {
                  value: 5,
                  message: 'Maksimum 5 drzwi',
                },
              })}
            />
            {errors.doorsNumber && <div className="text-danger">{errors.doorsNumber.message}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="luggageCapacity">Pojemność bagażnika [l]</label>
            <input
              id="luggageCapacity"
              className="form-control"
              type="number"
              {...register('luggageCapacity', {
                valueAsNumber: true,
                required: 'Podaj pojemność bagażnika',
                min: {
                  value: 0,
                  message: 'Wartość nie może być ujemna',
                },
              })}
            />
            {errors.luggageCapacity && <div className="text-danger">{errors.luggageCapacity.message}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="engineCapacity">Pojemność silnika [cm³]</label>
            <input
              id="engineCapacity"
              className="form-control"
              type="number"
              {...register('engineCapacity', {
                valueAsNumber: true,
                required: 'Podaj pojemność silnika',
                min: {
                  value: 1,
                  message: 'Wartość musi być dodatnia',
                },
              })}
            />
            {errors.engineCapacity && <div className="text-danger">{errors.engineCapacity.message}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="fuelType">Rodzaj paliwa</label>
            <select
              id="fuelType"
              className="form-select"
              {...register('fuelType', {
                valueAsNumber: true,
              })}
            >
              {fuelTypes.map((name, index) => (
                <option key={name} value={index}>{name}</option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="productionDate">Data produkcji</label>
            <input
              id="productionDate"
              className="form-control"
              type="date"
              {...register('productionDate', {
                required: 'Podaj datę produkcji',
              })}
            />
            {errors.productionDate && <div className="text-danger">{errors.productionDate.message}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="averageFuelConsumption">Średnie spalanie [l/100 km]</label>
            <input
              id="averageFuelConsumption"
              className="form-control"
              type="number"
              step="0.1"
              {...register('averageFuelConsumption', {
                valueAsNumber: true,
                required: 'Podaj średnie spalanie',
                min: {
                  value: 0.1,
                  message: 'Wartość musi być dodatnia',
                },
              })}
            />
            {errors.averageFuelConsumption && (
              <div className="text-danger">{errors.averageFuelConsumption.message}</div>
            )}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="bodyType">Typ nadwozia</label>
            <select
              id="bodyType"
              className="form-select"
              {...register('bodyType', {
                valueAsNumber: true,
              })}
            >
              {bodyTypes.map((name, index) => (
                <option key={name} value={index}>{name}</option>
              ))}
            </select>
          </div>

          <div className="col-12">
            <span className="form-label d-block">Wyposażenie</span>
            {areFeaturesPending && <p>Ładowanie wyposażenia...</p>}
            {areFeaturesError && <p className="text-danger">{featuresError.message}</p>}
            {!areFeaturesPending && !areFeaturesError && (
              <div className="row">
                {features.map((feature) => (
                  <div className="col-md-6" key={feature.id}>
                    <label className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        value={feature.id}
                        {...register('featureIds')}
                      />
                      <span className="form-check-label">{feature.name}</span>
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="col-12 d-flex gap-2">
            <button
              className="btn btn-primary"
              type="submit"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Zapisywanie...' : 'Dodaj samochód'}
            </button>
            <Link className="btn btn-secondary" to="/cars">
              Anuluj
            </Link>
          </div>
        </div>
      </form>
    </section>
  )
}
