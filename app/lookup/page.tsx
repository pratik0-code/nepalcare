'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

function LookupContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('npc') || '')
  const [patient, setPatient] = useState<any>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'not-found'>('idle')

  const handleSearch = async () => {
    if (!query) return
    setStatus('loading')
    try {
      const res = await fetch(`/api/patients/${query.toUpperCase()}`)
      if (res.status === 404) {
        setStatus('not-found')
        setPatient(null)
        return
      }
      if (!res.ok) throw new Error()
      const data = await res.json()
      setPatient(data)
      setStatus('idle')
    } catch {
      setStatus('error')
      setPatient(null)
    }
  }

  const handleClear = () => {
    setQuery('')
    setPatient(null)
    setStatus('idle')
    router.replace('/lookup')
  }

  const age = patient?.dob ? Math.floor((new Date().getTime() - new Date(patient.dob).getTime()) / 31557600000) : '—'

  return (
    <>
      <div className="page-header">
        <div className="nepal-accent"></div>
        <div className="page-title">Patient Lookup</div>
        <div className="page-subtitle">Search by National Patient Code</div>
      </div>

      <div className="search-bar">
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter NPC code (e.g. NPC-AB1234)..." 
          onKeyDown={(e) => { if (e.key === 'Enter') handleSearch() }}
        />
        <button className="btn btn-primary" onClick={handleSearch}>🔍 Search</button>
        <button className="btn btn-outline" onClick={handleClear}>Clear</button>
      </div>

      {status === 'loading' && <div>Loading...</div>}
      {status === 'not-found' && (
        <div className="alert alert-error">❌ No patient found matching "<strong>{query}</strong>". Check the code and try again.</div>
      )}
      {status === 'error' && (
        <div className="alert alert-error">⚠️ An error occurred while searching.</div>
      )}

      {patient && (
        <div>
          <div className="profile-header">
            <div className="avatar">{patient.firstName[0]}{patient.lastName[0]}</div>
            <div>
              <div className="profile-name">{patient.firstName} {patient.lastName}</div>
              <div className="profile-meta">{age} years · {patient.gender || '—'} · Blood: {patient.bloodGroup || 'Unknown'}</div>
              <div className="profile-meta" style={{ marginTop: 2 }}>📍 {patient.province || 'Nepal'} · 📞 {patient.phone || '—'}</div>
            </div>
            <div className="profile-code">
              <div className="profile-code-lbl">National Patient Code</div>
              <div className="profile-code-val">{patient.id}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>Registered: {new Date(patient.registeredAt).toLocaleDateString()}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{patient.hospital.name}</div>
            </div>
          </div>

          <div className="tab-bar">
            <div className="tab active">Medical History ({patient.reports?.length || 0})</div>
            <div className="tab">Details</div>
          </div>

          <div className="detail-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="detail-item">
              <div className="detail-key">Registered At</div>
              <div className="detail-val">{patient.hospital.name}</div>
            </div>
            <div className="detail-item">
              <div className="detail-key">Chief Complaint</div>
              <div className="detail-val">{patient.complaint || 'Not specified'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-key">Registered By (Biller)</div>
              <div className="detail-val">{patient.billerName || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-key">Referred To</div>
              <div className="detail-val">{patient.referralDoctor || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-key">Registration Fee</div>
              <div className="detail-val">Rs. {patient.registrationFee || 0}</div>
            </div>
          </div>

          <div className="section-divider">
            <span>Medical Reports</span>
            <div className="divider-line"></div>
            <button className="btn btn-outline btn-sm" onClick={() => router.push(`/reports/new?npc=${patient.id}`)}>+ Add Report</button>
          </div>

          {!patient.reports || patient.reports.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <div className="empty-icon">📋</div>
              <div className="empty-title">No reports yet</div>
              <div className="empty-sub">Use Add Report to log a visit</div>
            </div>
          ) : (
            patient.reports.map((r: any) => (
              <div className="report-card" key={r.id}>
                <div className="report-card-header">
                  <div>
                    <div className="report-card-title">{r.type} <span className="badge badge-blue">{r.hospital.name}</span></div>
                    <div className="report-card-meta">📅 {new Date(r.date).toLocaleDateString()} · {r.doctor}</div>
                  </div>
                </div>
                <div className="report-card-body" style={{ display: 'block' }}>
                  <div style={{ marginBottom: 10 }}><strong>Diagnosis / Findings:</strong><br/>{r.diagnosis}</div>
                  <div style={{ marginBottom: 10 }}><strong>Treatment / Prescription:</strong><br/>{r.treatment}</div>
                  <div><strong>Follow-up:</strong> {r.followup || 'None'}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </>
  )
}

export default function PatientLookup() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LookupContent />
    </Suspense>
  )
}
