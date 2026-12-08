import { useRef, useState, type ChangeEvent, type SyntheticEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { uploadCarPhoto } from '../services/carService'
import { queryKeys } from '../queries/queryKeys'

interface Props {
  carId: string
}

export default function CarPhotoUpload({ carId }: Props) {
  const queryClient = useQueryClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)

  const uploadMutation = useMutation({
    mutationFn: (selectedFile: File) => uploadCarPhoto(carId, selectedFile),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.car(carId),
      })

      queryClient.invalidateQueries({
        queryKey: ['cars'],
      })

      setFile(null)

      if (inputRef.current) {
        inputRef.current.value = ''
      }
    },
  })

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null
    setFile(selectedFile)
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!file) {
      return
    }

    uploadMutation.mutate(file)
  }

  return (
    <form className="card p-3 mt-3" onSubmit={handleSubmit}>
      <h2 className="h5">Dodaj zdjęcie</h2>
      <input
        ref={inputRef}
        className="form-control"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
      />
      <div>
        <button
          className="btn btn-primary mt-3"
          type="submit"
          disabled={!file || uploadMutation.isPending}
        >
          {uploadMutation.isPending ? 'Wysyłanie...' : 'Wyślij zdjęcie'}
        </button>
      </div>
      {uploadMutation.isError && (
        <p className="text-danger mt-2 mb-0">{uploadMutation.error.message}</p>
      )}
    </form>
  )
}
