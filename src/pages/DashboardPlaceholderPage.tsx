import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';

export function DashboardPlaceholderPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await authService.signOut();
    setSigningOut(false);
    navigate('/login', { replace: true });
  }

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 18px' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          background: 'var(--card)',
          border: '1px solid var(--line)',
          borderRadius: 16,
          padding: 20,
          boxShadow: 'var(--shadow)',
        }}
      >
        <div>
          <span className="pill green">Connected</span>
          <h1 style={{ margin: '8px 0 4px', fontSize: 24 }}>
            Job Switch Tracker
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            Signed in as <strong>{user?.email ?? 'Authenticated user'}</strong>
          </p>
        </div>

        <button
          type="button"
          className="btn"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </header>
    </div>
  );
}
