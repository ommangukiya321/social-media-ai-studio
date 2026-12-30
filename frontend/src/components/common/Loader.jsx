import { LoaderCircle } from 'lucide-react';

export function Spinner({ size = 18, className = '' }) {
  return <LoaderCircle size={size} className={`pg-spinner animate-spin ${className}`} aria-hidden="true" />;
}

export default function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="pg-page-loader">
      <span className="pg-loader-ring" aria-hidden="true" />
      <p className="pg-page-loader-label">{label}</p>
    </div>
  );
}
