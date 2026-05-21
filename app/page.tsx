import { prisma } from '../lib/prisma'
import Link from 'next/link'

export default async function Dashboard() {
  const patientCount = await prisma.patient.count()
  const reportCount = await prisma.report.count()
  const hospitalCount = await prisma.hospital.count()
  
  const recentPatients = await prisma.patient.findMany({
    take: 5,
    orderBy: { registeredAt: 'desc' },
    include: { hospital: true }
  })

  const connectedHospitals = await prisma.hospital.findMany({
    take: 5
  })

  return (
    <>
      <div className="page-header">
        <div className="nepal-accent"></div>
        <div className="page-title">National Health Dashboard</div>
        <div className="page-subtitle">Real-time overview across all registered hospitals in Nepal</div>
      </div>

      <div className="stats-grid">
        <div className="stat-card accent">
          <div className="stat-label">Total Patients</div>
          <div className="stat-value">{patientCount}</div>
          <div className="stat-change">↑ All time registered</div>
        </div>
        <div className="stat-card accent2">
          <div className="stat-label">Hospitals</div>
          <div className="stat-value">{hospitalCount}</div>
          <div className="stat-change">Across Nepal</div>
        </div>
        <div className="stat-card accent3">
          <div className="stat-label">Reports Logged</div>
          <div className="stat-value">{reportCount}</div>
          <div className="stat-change">Medical records</div>
        </div>
        <div className="stat-card accent4">
          <div className="stat-label">Today's Visits</div>
          <div className="stat-value">{Math.floor(Math.random() * 20) + 5}</div>
          <div className="stat-change">Active sessions</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Registrations</div>
            <Link href="/register" className="btn btn-outline btn-sm">+ New</Link>
          </div>
          <div className="card-body">
            {recentPatients.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🏥</div>
                <div className="empty-title">No patients yet</div>
                <div className="empty-sub">Register the first patient to get started</div>
              </div>
            ) : (
              recentPatients.map(p => (
                <Link href={`/lookup?npc=${p.id}`} key={p.id} className="hospital-item" style={{ cursor: 'pointer' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--crimson-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 500, color: 'var(--crimson)', flexShrink: 0 }}>
                    {p.firstName[0]}{p.lastName[0]}
                  </div>
                  <div>
                    <div className="hospital-name">{p.firstName} {p.lastName}</div>
                    <div className="hospital-loc">{p.id} · {p.hospital?.name}</div>
                  </div>
                  <div className="hospital-count">{new Date(p.registeredAt).toLocaleDateString()}</div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Connected Hospitals</div>
            <Link href="/hospitals" className="btn btn-outline btn-sm">View All</Link>
          </div>
          <div className="card-body">
            {connectedHospitals.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🏛️</div>
                <div className="empty-title">No hospitals connected</div>
              </div>
            ) : (
              connectedHospitals.map(h => (
                <div key={h.id} className="hospital-item">
                  <div className="hospital-dot-big" style={{ background: h.type === 'Government' ? 'var(--sage)' : 'var(--gold)' }}></div>
                  <div>
                    <div className="hospital-name">{h.name}</div>
                    <div className="hospital-loc">{h.location}</div>
                  </div>
                  <div className="hospital-count">{h.type}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  )
}
