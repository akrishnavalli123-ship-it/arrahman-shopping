import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function AdminRoute() {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullPage />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        padding: '40px 20px',
        textAlign: 'center',
      }}>
        <span style={{ fontSize: '4rem', marginBottom: '16px' }}>🔒</span>
        <h1 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '2rem',
          marginBottom: '8px',
          color: 'var(--color-text)',
        }}>
          Access Denied
        </h1>
        <p style={{
          color: 'var(--color-text-light)',
          fontSize: '1.1rem',
          maxWidth: '400px',
        }}>
          You don't have admin privileges to access this page. Please contact the store administrator.
        </p>
      </div>
    );
  }

  return <Outlet />;
}
