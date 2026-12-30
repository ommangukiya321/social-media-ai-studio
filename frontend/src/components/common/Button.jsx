import { Spinner } from './Loader';

export default function Button({
  variant = 'primary',
  loading = false,
  children,
  className = '',
  type = 'button',
  ...props
}) {
  const variantClass =
    variant === 'primary'
      ? 'pg-btn pg-btn-primary'
      : variant === 'outline'
        ? 'pg-btn pg-btn-outline'
        : 'pg-btn pg-btn-soft';

  return (
    <button type={type} className={`${variantClass} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading && <Spinner size={16} />}
      {children}
    </button>
  );
}
