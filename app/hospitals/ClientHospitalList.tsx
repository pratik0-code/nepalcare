'use client'

import { useState } from 'react'

export default function ClientHospitalList({ initialHospitals }: { initialHospitals: any[] }) {
  const [hospitals, setHospitals] = useState(initialHospitals)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete ${name}?\n\nWARNING: All patients, reports, and staff tied to this hospital will be permanently removed!`)) return
    
    setDeletingId(id)
    try {
      const res = await fetch(`/api/super-admin/hospitals/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      setHospitals(hospitals.filter(h => h.id !== id))
    } catch (e) {
      alert('Error deleting hospital.')
    } finally {
      setDeletingId(null)
    }
  }

  if (hospitals.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🏛️</div>
        <div className="empty-title">No hospitals registered</div>
        <div className="empty-sub">Use the System Setup tab to add a hospital.</div>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
      {hospitals.map(h => (
        <div className="card" key={h.id} style={{ position: 'relative' }}>
          {deletingId === h.id && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
              Deleting...
            </div>
          )}
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--navy)' }}>{h.name}</div>
              <button 
                onClick={() => handleDelete(h.id, h.name)}
                style={{ background: 'rgba(255, 0, 0, 0.1)', border: 'none', cursor: 'pointer', color: '#ff4d4d', padding: '4px 8px', borderRadius: 4, transition: 'all 0.2s' }}
                title="Delete Hospital"
              >
                Delete
              </button>
            </div>
            <div style={{ marginBottom: 10 }}>
              <span className={`badge ${h.type === 'Government' ? 'badge-green' : h.type === 'Teaching' ? 'badge-blue' : h.type === 'Private' ? 'badge-amber' : 'badge-red'}`}>{h.type}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>📍 {h.location}</div>
            <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)' }}>
              <span>🛏 {h.beds} beds</span>
              <span>📅 Est. {h.established}</span>
            </div>
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80' }}></div>
              <span style={{ fontSize: 12, color: 'var(--sage)' }}>Connected to NepalCare</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
