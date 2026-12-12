import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_MB, formatFileSize, readImageFile } from '../../lib/format'
import { Button } from '../../components/ui/Button'

export function ImageUpload({ value, onChange, label = 'Photo', hint, error, id = 'image-upload' }) {
  const inputRef = useRef(null)
  const [localError, setLocalError] = useState('')

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setLocalError('')
    try {
      const attachment = await readImageFile(file)
      onChange(attachment)
    } catch (err) {
      setLocalError(err.message)
    }
  }

  const shownError = error || localError

  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {value ? (
        <div className="file-preview">
          <img src={value.previewUrl} alt={`Preview of ${value.name}`} />
          <div className="grow">
            <div className="small strong wrap-anywhere">{value.name}</div>
            <div className="xs muted">
              {formatFileSize(value.size)} · ready to attach
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onChange(null)} aria-label={`Remove ${value.name}`}>
            <Trash2 size={16} />
            Remove
          </Button>
        </div>
      ) : (
        <div className="file-drop">
          <ImagePlus size={26} aria-hidden="true" style={{ color: 'var(--blue)' }} />
          <p className="small">
            <strong>Choose an image</strong> from this device
          </p>
          <p className="xs muted">PNG, JPG or WebP · up to {MAX_UPLOAD_MB} MB</p>
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            onChange={handleFile}
            className="sr-only"
          />
          <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
            Browse files
          </Button>
        </div>
      )}
      {hint && !shownError ? <span className="hint">{hint}</span> : null}
      {shownError ? (
        <span className="error-text" role="alert">
          {shownError}
        </span>
      ) : null}
    </div>
  )
}
