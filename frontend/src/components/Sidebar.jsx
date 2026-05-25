import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/vehicles', label: 'Vehicles' },
  { to: '/fuel', label: 'Fuel' },
  { to: '/alerts', label: 'Alerts' }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <img src="/logo.svg" alt="FuelTracks" className="logo" />
      <nav>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} end={link.to === '/'}>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
