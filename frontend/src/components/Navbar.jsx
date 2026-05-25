import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div>
        <h1>FuelTracks</h1>
        <p>Live fleet fuel and telemetry monitoring</p>
      </div>
      <div className="topbar-actions">
        <span>{user?.name || 'Operator'}</span>
        <button className="secondary-btn" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}
