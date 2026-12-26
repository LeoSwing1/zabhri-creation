'use client';

/**
 * The last resort: an error in the root layout itself, where the header,
 * footer and stylesheet may never have rendered. It has to carry its own
 * <html> and <body>, and it cannot rely on any of the site's CSS, so the few
 * styles it needs are inline.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#FAF7F2',
          color: '#241318',
          fontFamily: 'Georgia, "Times New Roman", serif',
          padding: '24px',
        }}
      >
        <div style={{ maxWidth: '44ch', textAlign: 'center' }}>
          <h1 style={{ fontSize: '30px', lineHeight: 1.2, margin: 0 }}>
            Zabhri Creations will be back shortly.
          </h1>
          <p style={{ marginTop: '14px', fontSize: '16px', color: '#6E5B5F' }}>
            Something failed while loading the site. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: '26px',
              padding: '13px 26px',
              border: 'none',
              background: '#C8155C',
              color: '#FFFFFF',
              fontFamily: 'inherit',
              fontSize: '13px',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
          {error.digest && (
            <p style={{ marginTop: '26px', fontSize: '12px', color: 'rgba(110,91,95,0.7)' }}>
              Reference {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
