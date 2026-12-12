import { useState } from 'react'
import { Eye, EyeOff, Search } from 'lucide-react'

export function Field({ label, htmlFor, hint, error, required, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      {label ? (
        <label htmlFor={htmlFor}>
          {label}
          {required ? <span aria-hidden="true"> *</span> : null}
        </label>
      ) : null}
      {children}
      {hint && !error ? <span className="hint">{hint}</span> : null}
      {error ? (
        <span className="error-text" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}

export function Input({ className = '', ...rest }) {
  return <input className={`input ${className}`} {...rest} />
}

export function PasswordInput({ className = '', ...rest }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="password-wrap">
      <input
        className={`input ${className}`}
        type={visible ? 'text' : 'password'}
        {...rest}
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        title={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </div>
  )
}

export function Select({ children, className = '', ...rest }) {
  return (
    <select className={`select ${className}`} {...rest}>
      {children}
    </select>
  )
}

export function Textarea({ className = '', ...rest }) {
  return <textarea className={`textarea ${className}`} {...rest} />
}

export function SearchInput({ label = 'Search', value, onChange, placeholder, id = 'search' }) {
  return (
    <div className="search-wrap">
      <Search size={16} aria-hidden="true" />
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="search"
        className="input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}
