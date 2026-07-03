import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const styles = {
  nav: {
    background: '#1a1a2e',
    padding: '0 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 2px 20px rgba(0,0,0,.25)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    textDecoration: 'none',
  },
  brandIcon: {
    fontSize: 24,
  },
  brandText: {
    fontFamily: 'Playfair Display, serif',
    fontSize: 20,
    fontWeight: 700,
    color: '#c9a84c',
    letterSpacing: .5,
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    background: 'rgba(201,168,76,.15)',
    border: '1px solid rgba(201,168,76,.3)',
    color: '#c9a84c',
    padding: '4px 12px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: .5,
  },
  userName: {
    color: '#f8f7f4',
    fontSize: 14,
    fontWeight: 500,
    marginRight: 4,
  },
  logoutBtn: {
    background: 'rgba(192,57,43,.15)',
    border: '1px solid rgba(192,57,43,.3)',
    color: '#e74c3c',
    padding: '7px 16px',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all .2s',
  },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [hovering, setHovering] = useState(false);

  const handleLogout = async () => {
    await logout();
    showToast('Logged out successfully');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav style={styles.nav}>
      <a href="/" style={styles.brand}>
        <span style={styles.brandIcon}>📚</span>
        <span style={styles.brandText}>LibraryMS</span>
      </a>
      <div style={styles.right}>
        <span style={styles.userName}>Hello, {user.name}</span>
        <span style={styles.chip}>{user.role}</span>
        <button
          style={{
            ...styles.logoutBtn,
            background: hovering ? 'rgba(192,57,43,.3)' : 'rgba(192,57,43,.15)',
          }}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
