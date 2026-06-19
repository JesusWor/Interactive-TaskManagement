import { useState } from 'react'
import { Eye, EyeOff, Zap, CheckSquare, Users, BarChart3 } from 'lucide-react'
import { useApp } from '../../context/AppContext'

export function LoginPage() {
  const { login } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const ok = await login(email, password)
    if (!ok) setError('Invalid email or password')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-[52%] bg-foreground flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="text-white" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '18px', letterSpacing: '-0.02em' }}>
            TaskFlow
          </span>
        </div>

        <div>
          <h1 className="text-white mb-6" style={{ fontFamily: 'var(--font-display)', fontSize: '42px', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.03em' }}>
            Manage work.<br />
            Ship faster.<br />
            <span style={{ color: 'var(--primary)' }}>Together.</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', lineHeight: 1.6 }}>
            A professional task management platform for modern engineering teams.
            Real-time collaboration, multi-view workflows, and zero context switching.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { icon: CheckSquare, label: 'Tasks & Subtasks', value: '—' },
              { icon: Users, label: 'Team Members', value: '—' },
              { icon: BarChart3, label: 'Progress Tracking', value: '—' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-lg p-4" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <Icon size={18} style={{ color: 'var(--primary)' }} className="mb-2" />
                <div className="text-white" style={{ fontWeight: 600, fontSize: '18px' }}>{value}</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginTop: '2px' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px' }}>
          © {new Date().getFullYear()} TaskFlow · Built for productive teams
        </p>
      </div>

      {/* Right panel - login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-7 h-7 bg-primary rounded flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '16px' }}>TaskFlow</span>
          </div>

          <h2 className="mb-1" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '26px', letterSpacing: '-0.02em' }}>
            Sign in
          </h2>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '14px', marginBottom: '28px' }}>
            Welcome back. Enter your credentials to continue.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-1.5" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--foreground)' }}>
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-md outline-none transition-all"
                style={{
                  border: '1px solid var(--border)',
                  background: 'var(--card)',
                  fontSize: '14px',
                  color: 'var(--foreground)',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.12)' }}
                onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none' }}
                placeholder="you@company.io"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--foreground)' }}>Password</label>
                <button type="button" style={{ fontSize: '12px', color: 'var(--primary)' }}>Forgot password?</button>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 pr-10 rounded-md outline-none transition-all"
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--card)',
                    fontSize: '14px',
                    color: 'var(--foreground)',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.12)' }}
                  onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none' }}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="px-3 py-2.5 rounded-md" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: '13px' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-md transition-all"
              style={{
                background: loading ? 'rgba(79,70,229,0.7)' : 'var(--primary)',
                color: 'var(--primary-foreground)',
                fontWeight: 600,
                fontSize: '14px',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

        </div>
      </div>
    </div>
  )
}