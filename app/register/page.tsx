'use client'

import { useState, useEffect } from 'react'

export default function RegisterPatient() {
  const [hospitals, setHospitals] = useState<any[]>([])
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', dob: '', gender: '', bloodGroup: '',
    phone: '', address: '', province: '', billerName: '', referralDoctor: '', complaint: '', registrationFee: ''
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [generatedPatient, setGeneratedPatient] = useState<any>(null)

  useEffect(() => {
    fetch('/api/hospitals').then(res => res.json()).then(data => setHospitals(data))
  }, [])

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    if (!formData.firstName || !formData.lastName || !formData.dob) {
      setStatus('error')
      return
    }

    setStatus('loading')
    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setGeneratedPatient(data)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  const copyCode = () => {
    if (generatedPatient) {
      navigator.clipboard.writeText(generatedPatient.id)
      alert('Copied!')
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="nepal-accent"></div>
        <div className="page-title">Register New Patient</div>
        <div className="page-subtitle">A unique National Patient Code (NPC) will be generated</div>
      </div>

      <div className="two-col">
        <div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Personal Information</div>
            </div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="Sita" />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Sharma" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date of Birth *</label>
                  <input type="date" name="dob" value={formData.dob} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="">Select</option>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Blood Group</label>
                  <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange}>
                    <option value="">Unknown</option>
                    <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                    <option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="98XXXXXXXX" />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Ward No., VDC/Municipality, District" />
              </div>
              <div className="form-group">
                <label>Province</label>
                <select name="province" value={formData.province} onChange={handleChange}>
                  <option value="">Select Province</option>
                  <option>Koshi</option><option>Madhesh</option><option>Bagmati</option>
                  <option>Gandaki</option><option>Lumbini</option><option>Karnali</option><option>Sudurpashchim</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '16px' }}>
            <div className="card-header">
              <div className="card-title">Registering Hospital</div>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label>Biller's Name</label>
                <input type="text" name="billerName" value={formData.billerName} onChange={handleChange} placeholder="Name of staff registering" />
              </div>
              <div className="form-group">
                <label>Doctor to Visit</label>
                <input type="text" name="referralDoctor" value={formData.referralDoctor} onChange={handleChange} placeholder="Dr. Name / Department" />
              </div>
              <div className="form-group">
                <label>Registration Fee Paid (Rs.)</label>
                <input type="number" name="registrationFee" value={formData.registrationFee} onChange={handleChange} placeholder="e.g. 500" />
              </div>
              <div className="form-group">
                <label>Chief Complaint / Reason for Visit</label>
                <textarea name="complaint" value={formData.complaint} onChange={handleChange} placeholder="Brief reason for first visit..."></textarea>
              </div>

              <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleSubmit} disabled={status === 'loading'}>
                {status === 'loading' ? 'Registering...' : '🪪 Generate Patient Code & Register'}
              </button>
            </div>
          </div>
        </div>

        <div>
          {status === 'success' && (
            <div className="alert alert-success" style={{ marginBottom: 16 }}>✅ Patient successfully registered!</div>
          )}
          {status === 'error' && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠️ Please fill in all required fields.</div>
          )}

          <div className="patient-code-box" style={{ display: generatedPatient ? 'block' : 'none', marginTop: 0 }}>
            <div className="code-label">National Patient Code</div>
            <div className="patient-code">{generatedPatient?.id}</div>
            <div className="code-sub">Issued by <span>{generatedPatient?.hospital?.name}</span></div>
            <button className="copy-btn" onClick={copyCode}>📋 Copy Code</button>
            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>This code must be presented at every hospital visit across Nepal</div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '16px' }}>
            <div className="card-header"><div className="card-title">How the NPC System Works</div></div>
            <div className="card-body">
              <div style={{ fontSize: '13px', color: 'var(--text-mid)', lineHeight: 1.8 }}>
                <div style={{ marginBottom: '10px' }}>
                  <strong style={{ color: 'var(--crimson)' }}>Step 1</strong> — Patient registers at any hospital. A unique <strong>National Patient Code (NPC)</strong> is generated.
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong style={{ color: 'var(--crimson)' }}>Step 2</strong> — The NPC is linked to all future visits, labs, prescriptions, and diagnoses across any hospital in Nepal.
                </div>
                <div>
                  <strong style={{ color: 'var(--crimson)' }}>Step 3</strong> — Any hospital can retrieve a patient's complete medical history by entering their NPC.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
