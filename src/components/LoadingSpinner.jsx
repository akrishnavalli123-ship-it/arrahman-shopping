export default function LoadingSpinner({ fullPage = false }) {
  return (
    <>
      <style>{`
        .glass-spinner-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px;
        }
        .glass-spinner-wrapper.full-page {
          min-height: 60vh;
          padding-top: var(--header-height);
        }
        .liquid-glass-spinner {
          width: 44px; height: 44px;
          border-radius: 50%;
          border: 3px solid rgba(16, 117, 56, 0.15);
          border-top-color: var(--color-primary);
          border-right-color: var(--color-accent);
          box-shadow: 0 0 20px rgba(16, 117, 56, 0.25);
          animation: spin 0.7s cubic-bezier(0.68, -0.55, 0.27, 1.55) infinite;
        }
      `}</style>
      <div className={`glass-spinner-wrapper ${fullPage ? 'full-page' : ''}`}>
        <div className="liquid-glass-spinner" />
      </div>
    </>
  );
}
