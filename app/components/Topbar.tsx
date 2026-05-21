'use client'

import { useRouter } from 'next/navigation';

export default function Topbar({ userName, hospitalName }: { userName?: string | null, hospitalName?: string | null }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="topbar">
      <div className="logo">
        <div className="logo-icon">🏥</div>
        <div>
          <div className="logo-text">NepalCare</div>
          <div className="logo-sub">National Health Record System</div>
        </div>
      </div>
      <div className="topbar-right">
        {hospitalName && (
          <div className="hospital-badge">
            <div className="hospital-dot"></div>
            <span id="current-hospital-name">{hospitalName}</span>
          </div>
        )}
        {userName && (
          <div className="hospital-badge">👤 {userName}</div>
        )}
        <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{ padding: '4px 12px', fontSize: 13, height: 'auto' }}>
          Logout
        </button>
      </div>
    </div>
  );
}
