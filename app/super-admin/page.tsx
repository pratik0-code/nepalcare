'use client'

import { useState } from 'react'

export default function SuperAdmin() {
  const [formData, setFormData] = useState({
    code: '', name: '', location: '', type: 'Government', beds: '', established: ''
  })
  const [status, setStatus] = useState('idle')
  const [createdAdmin, setCreatedAdmin] = useState<any>(null)

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setStatus('loading')
    try {
      const res = await fetch('/api/super-admin/hospitals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          beds: parseInt(formData.beds),
          established: parseInt(formData.established)
        })
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setCreatedAdmin(data.admin)
      setStatus('success')
      setFormData({ code: '', name: '', location: '', type: 'Government', beds: '', established: '' })
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Super Admin Dashboard</div>
        <div className="page-subtitle">Add new hospitals and generate their initial admin credentials</div>
      </div>

      <div className="card" style={{ maxWidth: 600 }}>
        <div className="card-header"><div className="card-title">Register New Hospital</div></div>
        <div className="card-body">
          <div className="form-group">
            <label>Hospital Code (Unique, e.g. BIR)</label>
            <input type="text" name="code" value={formData.code} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Hospital Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Type</label>
            <select name="type" value={formData.type} onChange={handleChange}>
              <option>Government</option>
              <option>Private</option>
              <option>Teaching</option>
              <option>Mission</option>
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Beds</label>
              <input type="number" name="beds" value={formData.beds} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Established Year</label>
              <input type="number" name="established" value={formData.established} onChange={handleChange} />
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={status === 'loading'}>
            Register Hospital
          </button>
        </div>
      </div>

      {status === 'success' && createdAdmin && (
        <div className="card" style={{ marginTop: 20, maxWidth: 600, border: '1px solid var(--accent-success)' }}>
          <div className="card-body">
            <h3 style={{ marginTop: 0 }}>✅ Hospital Created</h3>
            <p>Please share these credentials securely with the Hospital Admin:</p>
            <div style={{ padding: 12, background: 'rgba(0,0,0,0.2)', borderRadius: 8, marginTop: 12 }}>
              <div><strong>Login URL:</strong> /login</div>
              <div><strong>Username:</strong> {createdAdmin.username}</div>
              <div><strong>Password:</strong> {createdAdmin.password}</div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
