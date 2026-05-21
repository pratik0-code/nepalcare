'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar({ role }: { role?: string | null }) {
  const pathname = usePathname();

  const navItems = [
    { name: 'Register Patient', path: '/register', icon: '➕', roles: ['REGISTRATION'] },
    { name: 'Patient Lookup', path: '/lookup', icon: '🔍', roles: ['DOCTOR'] },
    { name: 'Add Report', path: '/reports/new', icon: '📋', roles: ['DOCTOR'] },
  ];

  const managementItems = [
    { name: 'Hospitals', path: '/hospitals', icon: '🏛️', roles: ['SUPER_ADMIN'] },
    { name: 'All Patients', path: '/patients', icon: '👥', roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN'] },
  ];

  const adminItems = [
    { name: 'System Setup', path: '/super-admin', icon: '⚙️', roles: ['SUPER_ADMIN'] },
    { name: 'Manage Staff', path: '/admin', icon: '👨‍⚕️', roles: ['HOSPITAL_ADMIN'] },
  ];

  return (
    <aside className="sidebar">
      {navItems.filter(item => !item.roles || item.roles.includes(role || '')).length > 0 && (
        <div className="nav-section">
          <div className="nav-label">Main Tasks</div>
          {navItems.filter(item => !item.roles || item.roles.includes(role || '')).map((item) => (
            <Link 
              key={item.path} 
              href={item.path} 
              className={`nav-item ${pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span> {item.name}
            </Link>
          ))}
        </div>
      )}
      {managementItems.filter(item => !item.roles || item.roles.includes(role || '')).length > 0 && (
        <div className="nav-section">
          <div className="nav-label">Management</div>
          {managementItems.filter(item => !item.roles || item.roles.includes(role || '')).map((item) => (
            <Link 
              key={item.path} 
              href={item.path} 
              className={`nav-item ${pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span> {item.name}
            </Link>
          ))}
        </div>
      )}
      {adminItems.filter(item => !item.roles || item.roles.includes(role || '')).length > 0 && (
        <div className="nav-section">
          <div className="nav-label">Administration</div>
          {adminItems.filter(item => !item.roles || item.roles.includes(role || '')).map((item) => (
            <Link 
              key={item.path} 
              href={item.path} 
              className={`nav-item ${pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span> {item.name}
            </Link>
          ))}
        </div>
      )}
      <div style={{ padding: '1.5rem', marginTop: 'auto' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.6 }}>
          🇳🇵 Ministry of Health<br />Nepal Government<br />
          <span style={{ color: 'var(--stone-dark)' }}>v1.0 · 2025</span>
        </div>
      </div>
    </aside>
  );
}
