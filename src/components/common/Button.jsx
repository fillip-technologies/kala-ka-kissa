import { Link } from 'react-router-dom'

export default function Button({
  children,
  to,
  onClick,
  variant = 'primary',
  className = '',
  type = 'button',
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer rounded-xl active:scale-95 text-center'

  const variants = {
    primary:
      'px-7 py-3 text-white bg-master-primary hover:bg-master-primary-hover shadow-lg shadow-master-primary/25 border border-master-borderLight',
    secondary:
      'px-7 py-3 text-master-text-main bg-master-surfaceHover hover:bg-master-surfaceActive border border-master-border hover:border-master-secondary/60',
    outline:
      'px-6 py-2.5 text-master-secondary border border-master-secondary/50 hover:bg-master-secondary/10 hover:border-master-secondary',
  }

  const combinedStyles = `${baseStyles} ${variants[variant] || variants.primary} ${className}`

  if (to) {
    return (
      <Link to={to} className={combinedStyles}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} onClick={onClick} className={combinedStyles}>
      {children}
    </button>
  )
}

