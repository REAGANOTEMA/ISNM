interface PageLoaderProps {
  label?: string;
}

export function PageLoader({ label = 'Loading' }: PageLoaderProps) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader__ambient" aria-hidden="true">
        <span className="page-loader__orb page-loader__orb--a" />
        <span className="page-loader__orb page-loader__orb--b" />
      </div>
      <div className="page-loader__brand" aria-hidden="true">
        <span className="page-loader__crest">ISNM</span>
      </div>
      <div className="page-loader__mark" aria-hidden="true">
        <span />
      </div>
      <p className="page-loader__label">{label}</p>
      <p className="page-loader__sub">Chosen to Serve</p>
    </div>
  );
}
