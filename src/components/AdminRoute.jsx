import { useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function AdminRoute() {
  const { user, profile, profileError, isAdmin, loading, refreshProfile } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  if (loading) {
    return <LoadingSpinner fullPage />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshProfile();
    setRefreshing(false);
  };

  if (!isAdmin) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70vh',
        padding: '100px 20px 40px',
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
          fontSize: '1.05rem',
          maxWidth: '480px',
          marginBottom: '20px',
        }}>
          You don't have admin privileges to access this page. Please contact the store administrator.
        </p>
        <div className="glass-panel" style={{
          padding: '16px 20px',
          maxWidth: '520px',
          width: '100%',
          textAlign: 'left',
          fontSize: '0.88rem',
          marginBottom: '16px',
        }}>
          <div><strong>Signed in as:</strong> {user.email}</div>
          <div style={{ wordBreak: 'break-all' }}><strong>User UID:</strong> <code>{user.uid}</code></div>
          <div>
            <strong>Firestore profile:</strong>{' '}
            {profileError
              ? <span style={{ color: 'var(--color-danger)' }}>{profileError}</span>
              : profile
                ? <>Found (<code>role: {String(profile.role)}</code>)</>
                : <span style={{ color: 'var(--color-danger)' }}>Document <code>profiles/{user.uid}</code> not found</span>}
          </div>
          <div style={{ marginTop: '8px', color: 'var(--color-text-secondary)' }}>
            Required in Firestore: collection <code>profiles</code>, document ID <code>{user.uid}</code>, field <code>role</code> = <code>"admin"</code>.
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleRefresh} disabled={refreshing}>
          {refreshing ? 'Checking...' : '🔄 Refresh Permissions'}
        </button>
      </div>
    );
  }

  return <Outlet />;
}
