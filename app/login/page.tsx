'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Login() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Login failed')
      }

      router.push('/')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '80px auto' }}>
      <div className="page-header" style={{ textAlign: 'center' }}>
        <div className="nepal-accent" style={{ margin: '0 auto 12px' }}></div>
        <div className="page-title">NepalCare Login</div>
        <div className="page-subtitle">National Health Record System</div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleLogin}>
            {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
            
            <div className="form-group">
              <label>Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                placeholder="bir.billing01" 
                required 
              />
            </div>
            
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="••••••••" 
                required 
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 24, fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
            <p><strong>Demo Accounts (Password: password123):</strong></p>
            <p>Super Admin: admin.super</p>
            <p>Hospital Admin: bir.admin</p>
            <p>Doctor: bir.sharma01</p>
            <p>Billing: bir.billing01</p>
          </div>
        </div>
      </div>
    </div>
  )
}
