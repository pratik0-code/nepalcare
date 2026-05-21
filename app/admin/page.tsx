'use client'

import { useState } from 'react'

export default function HospitalAdmin() {
  const [formData, setFormData] = useState({ name: '', role: 'DOCTOR' })
  const [status, setStatus] = useState('idle')
  const [createdStaff, setCreatedStaff] = useState<any>(null)

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setStatus('loading')
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setCreatedStaff(data.staff)
      setStatus('success')
      setFormData({ name: '', role: 'DOCTOR' })
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Hospital Staff Management</div>
        <div className="page-subtitle">Add doctors and registration staff. Usernames are auto-generated.</div>
      </div>

      <div className="card" style={{ maxWidth: 500 }}>
        <div className="card-header"><div className="card-title">Add New Staff</div></div>
        <div className="card-body">
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Dr. Ram Karki" />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="DOCTOR">Doctor</option>
              <option value="REGISTRATION">Registration / Billing</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={status === 'loading'}>
            Generate Credentials
          </button>
        </div>
      </div>

      {status === 'success' && createdStaff && (
        <div className="card" style={{ marginTop: 20, maxWidth: 500, border: '1px solid var(--accent-success)' }}>
          <div className="card-body">
            <h3 style={{ marginTop: 0 }}>✅ Staff Account Created</h3>
            <p>Please share these credentials securely with the staff member:</p>
            <div style={{ padding: 12, background: 'rgba(0,0,0,0.2)', borderRadius: 8, marginTop: 12 }}>
              <div><strong>Name:</strong> {createdStaff.name} ({createdStaff.role})</div>
              <div><strong>Username:</strong> {createdStaff.username}</div>
              <div><strong>Password:</strong> {createdStaff.password}</div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
