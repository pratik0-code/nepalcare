'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

function AddReportContent() {
  const searchParams = useSearchParams()
  const initialNpc = searchParams.get('npc') || ''

  const [npc, setNpc] = useState(initialNpc)
  const [patient, setPatient] = useState<any>(null)
  const [hospitals, setHospitals] = useState<any[]>([])
  
  const [formData, setFormData] = useState({
    type: 'General Consultation',
    date: new Date().toISOString().split('T')[0],
    doctor: '',
    diagnosis: '',
    treatment: '',
    followup: 'No'
  })
  
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'verify-error'>('idle')

  useEffect(() => {
    if (initialNpc) {
      verifyPatient(initialNpc)
    }
  }, [initialNpc])

  const verifyPatient = async (code: string = npc) => {
    if (!code) return
    try {
      const res = await fetch(`/api/patients/${code.toUpperCase()}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setPatient(data)
      setStatus('idle')
    } catch {
      setPatient(null)
      setStatus('verify-error')
    }
  }

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    if (!patient) {
      setStatus('error')
      return
    }
    setStatus('loading')
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, patientId: patient.id })
      })
      if (!res.ok) throw new Error()
      setStatus('success')
      setFormData({ ...formData, doctor: '', diagnosis: '', treatment: '' })
      setPatient(null)
      setNpc('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="nepal-accent"></div>
        <div className="page-title">Add Medical Report</div>
        <div className="page-subtitle">Log a new medical report or prescription for an existing patient</div>
      </div>

      <div className="two-col">
        <div>
          <div className="card">
            <div className="card-header"><div className="card-title">Patient Identification</div></div>
            <div className="card-body">
              <div className="form-group">
                <label>National Patient Code *</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input type="text" value={npc} onChange={e => setNpc(e.target.value)} placeholder="NPC-XXXXXX" style={{ flex: 1 }} />
                  <button className="btn btn-outline btn-sm" onClick={() => verifyPatient()}>Verify</button>
                </div>
              </div>
              {patient && (
                <div className="alert alert-success">✅ Found: {patient.firstName} {patient.lastName} — {patient.id}</div>
              )}
              {status === 'verify-error' && (
                <div className="alert alert-error">❌ Patient not found. Check the NPC code.</div>
              )}
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-header"><div className="card-title">Report Details</div></div>
            <div className="card-body">
              <div className="form-group">
                <label>Report Type</label>
                <select name="type" value={formData.type} onChange={handleChange}>
                  <option>General Consultation</option>
                  <option>Lab Test Results</option>
                  <option>Radiology / Imaging</option>
                  <option>Prescription</option>
                  <option>Surgical Report</option>
                  <option>Discharge Summary</option>
                  <option>Specialist Referral</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date of Visit</label>
                <input type="date" name="date" value={formData.date} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Attending Doctor</label>
                <input type="text" name="doctor" value={formData.doctor} onChange={handleChange} placeholder="Dr. Name, Department" />
              </div>
              <div className="form-group">
                <label>Diagnosis / Findings</label>
                <textarea name="diagnosis" value={formData.diagnosis} onChange={handleChange} placeholder="Clinical findings and diagnosis..."></textarea>
              </div>
              <div className="form-group">
                <label>Treatment / Prescription</label>
                <textarea name="treatment" value={formData.treatment} onChange={handleChange} placeholder="Treatment plan, medications prescribed..."></textarea>
              </div>
              <div className="form-group">
                <label>Follow-up Required?</label>
                <select name="followup" value={formData.followup} onChange={handleChange}>
                  <option value="No">No follow-up needed</option>
                  <option value="1 week">1 week</option>
                  <option value="2 weeks">2 weeks</option>
                  <option value="1 month">1 month</option>
                  <option value="3 months">3 months</option>
                  <option value="As needed">As needed</option>
                </select>
              </div>
              <button className="btn btn-success" style={{ width: '100%' }} onClick={handleSubmit} disabled={status === 'loading'}>
                {status === 'loading' ? 'Saving...' : '💾 Save Report to Record'}
              </button>
            </div>
          </div>
        </div>

        <div>
          {status === 'success' && <div className="alert alert-success" style={{ marginBottom: 16 }}>✅ Report saved successfully!</div>}
          {status === 'error' && <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠️ Please verify the patient code and fill all required fields.</div>}

          <div className="card">
            <div className="card-header"><div className="card-title">Report Summary Preview</div></div>
            <div className="card-body">
              {!patient ? (
                <div className="empty-state">
                  <div className="empty-icon">📋</div>
                  <div className="empty-title">No patient verified</div>
                  <div className="empty-sub">Verify a patient to see a preview here</div>
                </div>
              ) : (
                <div style={{ fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{patient.firstName} {patient.lastName}</div>
                      <div style={{ color: 'var(--text-muted)' }}>{patient.id}</div>
                    </div>
                    <span className="badge badge-blue">{formData.type}</span>
                  </div>
                  <div className="detail-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div className="detail-item"><div className="detail-key">Date</div><div className="detail-val">{formData.date || '—'}</div></div>
                    <div className="detail-item"><div className="detail-key">Doctor</div><div className="detail-val">{formData.doctor || '—'}</div></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default function AddReport() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AddReportContent />
    </Suspense>
  )
}
