interface PageLoaderProps {
  label?: string;
}

export function PageLoader({ label = 'Loading' }: PageLoaderProps) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader__mark" aria-hidden="true">
        <span />
      </div>
      <p>{label}</p>
    </div>
  );
}
