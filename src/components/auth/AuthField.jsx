import { useState } from 'react'

/**
 * Editorial underline input used on the auth pages.
 * `type="password"` gets a Show/Hide toggle. `aside` sits on the label row (e.g. "Forgot password?").
 */
export default function AuthField({ id, label, type = 'text', error, hint, aside, className = '', ...inputProps }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#6B615B]">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? 'text' : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
          className={`w-full h-12 ${isPassword ? 'pr-14' : ''} bg-transparent border-0 border-b-[1.5px] rounded-none text-[16px] text-[#221C19] placeholder:text-[#B5ABA3] outline-none transition-colors focus:border-[#904528] ${
            error ? 'border-[#B4362F]' : 'border-[#D9CFC1] hover:border-[#B9AC9C]'
          }`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-0 top-1/2 -translate-y-1/2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8C7F76] hover:text-[#904528] cursor-pointer"
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-[12.5px] text-[#B4362F]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[12.5px] text-[#8C7F76]">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
