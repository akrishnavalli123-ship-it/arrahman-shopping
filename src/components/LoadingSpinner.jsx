export default function LoadingSpinner({ fullPage = false }) {
  return (
    <>
      <style>{`
        .spinner-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
        }
        .spinner-wrapper.full-page {
          min-height: 60vh;
          padding-top: var(--header-height);
        }
        .spinner {
          width: 28px; height: 28px;
          border: 2px solid var(--color-border);
          border-top-color: var(--color-primary);
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
      `}</style>
      <div className={`spinner-wrapper ${fullPage ? 'full-page' : ''}`}>
        <div className="spinner" />
      </div>
    </>
  );
}
