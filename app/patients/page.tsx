import { prisma } from '@/lib/prisma'
import Link from 'next/link'

import { headers } from 'next/headers'

export default async function PatientsList() {
  const headersList = await headers()
  const role = headersList.get('x-user-role')
  const hospitalId = headersList.get('x-user-hospital')

  const query = role === 'HOSPITAL_ADMIN' && hospitalId 
    ? { hospitalId: hospitalId } 
    : {}

  const patients = await prisma.patient.findMany({
    where: query,
    include: {
      reports: true
    },
    orderBy: { registeredAt: 'desc' }
  })

  return (
    <>
      <div className="page-header">
        <div className="nepal-accent"></div>
        <div className="page-title">All Registered Patients</div>
        <div className="page-subtitle">Complete list of nationally registered patients</div>
      </div>
      <div className="card">
        <div className="card-body">
          {patients.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <div className="empty-title">No patients registered yet</div>
              <div className="empty-sub">Use Register Patient to add the first record</div>
            </div>
          ) : (
            <table className="records-table">
              <thead>
                <tr>
                  <th>NPC Code</th>
                  <th>Name</th>
                  <th>Age / Gender</th>
                  <th>Blood</th>
                  <th>Province</th>
                  <th>Registered At</th>
                  <th>Reports</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {patients.map(p => {
                  const age = p.dob ? Math.floor((new Date().getTime() - new Date(p.dob).getTime()) / 31557600000) : '—'
                  const rCount = p.reports.length
                  return (
                    <tr key={p.id}>
                      <td><code style={{ fontSize: 12, background: 'var(--stone)', padding: '2px 6px', borderRadius: 4 }}>{p.id}</code></td>
                      <td style={{ fontWeight: 500 }}>{p.firstName} {p.lastName}</td>
                      <td>{age}y · {p.gender || '—'}</td>
                      <td>{p.bloodGroup || '—'}</td>
                      <td>{p.province || '—'}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(p.registeredAt).toLocaleDateString()}</td>
                      <td><span className={`badge ${rCount > 0 ? 'badge-green' : 'badge-amber'}`}>{rCount} report{rCount !== 1 ? 's' : ''}</span></td>
                      <td><Link href={`/lookup?npc=${p.id}`} className="btn btn-outline btn-sm">View →</Link></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}
