'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('FATAL Global Error Boundary caught:', error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '20px', textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ backgroundColor: '#fee2e2', borderRadius: '50%', width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <span style={{ fontSize: '32px' }}>⚠️</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: '0 0 16px' }}>Critical Application Error</h1>
          <p style={{ maxWidth: '400px', color: '#6b7280', marginBottom: '32px' }}>
            A fatal error occurred that broke the root layout. The application could not recover normally.
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={() => reset()} 
              style={{ padding: '10px 20px', backgroundColor: '#005c42', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Reload Application
            </button>
            <button 
              onClick={() => window.location.href = '/'} 
              style={{ padding: '10px 20px', backgroundColor: 'transparent', color: '#374151', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Go to Homepage
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
