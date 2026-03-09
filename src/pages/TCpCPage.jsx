import { useState } from 'react'
import { simulateTCpC } from '../utils/simulation'
import { Shield, Eye, EyeOff, Lock, CheckCircle } from 'lucide-react'

export default function TCpCPage() {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [result, setResult] = useState(null)
  const [authStep, setAuthStep] = useState(0)
  const [authenticated, setAuthenticated] = useState(false)

  function simulate() {
    if (!password) return
    const r = simulateTCpC(password)
    setResult(r)
    setAuthStep(0)
    setAuthenticated(false)
  }

  function stepAuth() {
    if (!result) return
    if (authStep < result.steps.length) {
      setAuthStep(prev => prev + 1)
    } else {
      setAuthenticated(true)
    }
  }

  const comparisons = [
    { scheme: 'TCpC (Two Clicks per Character)', clicks: result?.totalClicks || 0, entropy: result?.entropy || 0, shoulder: 'Resistant', replay: 'Protected' },
    { scheme: 'Standard Password', clicks: password.length, entropy: (password.length * 4.7).toFixed(1), shoulder: 'Vulnerable', replay: 'Vulnerable' },
    { scheme: 'PIN (4-digit)', clicks: 4, entropy: '13.3', shoulder: 'Vulnerable', replay: 'Vulnerable' },
    { scheme: 'OTP (6-digit)', clicks: 6, entropy: '19.9', shoulder: 'Moderate', replay: 'Protected' },
  ]

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--accent)', fontWeight: 700 }}>
          TCpC — Two Clicks per Character Authentication
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
          Confidentiality-focused IoT authentication scheme simulation
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Input */}
        <div className="card">
          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Input Password
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setResult(null); setAuthenticated(false) }}
                placeholder="Enter password to simulate..."
                style={{ width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 4, padding: '0.6rem 2.5rem 0.6rem 0.75rem', color: 'var(--text)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', outline: 'none' }}
              />
              <button onClick={() => setShow(s => !s)} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                {show ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <button className="btn btn-success" onClick={simulate} disabled={!password}>
              <Shield size={12} style={{ marginRight: 4 }} />Simulate
            </button>
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            TCpC encodes each character as two grid clicks: <span style={{ color: 'var(--accent)' }}>row</span> and <span style={{ color: 'var(--accent)' }}>column</span> indices. This prevents shoulder-surfing attacks and keyloggers common in IoT kiosk environments.
          </p>
        </div>

        {/* Stats */}
        <div className="card">
          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Security Metrics
          </div>
          {result ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {[
                { label: 'Password Length', value: result.length, color: 'var(--text)' },
                { label: 'Total Clicks', value: result.totalClicks, color: 'var(--accent)' },
                { label: 'Entropy (bits)', value: result.entropy, color: 'var(--accent3)' },
                { label: 'Clicks/Char', value: '2', color: 'var(--warn)' },
              ].map(m => (
                <div key={m.label} style={{ padding: '0.75rem', background: 'var(--surface2)', borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: m.color }}>{m.value}</div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.65rem', marginTop: 2 }}>{m.label}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120, color: 'var(--muted)', fontSize: '0.75rem' }}>
              Enter a password and click Simulate
            </div>
          )}
        </div>
      </div>

      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeSlideIn 0.4s ease' }}>
          {/* Encoding Table */}
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              TCpC Encoding — Each character → 2 grid clicks
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {result.steps.map((s, i) => (
                <div key={i} style={{
                  padding: '0.6rem 0.75rem',
                  background: i < authStep ? 'rgba(16,185,129,0.1)' : 'var(--surface2)',
                  border: `1px solid ${i < authStep ? 'var(--accent3)' : 'var(--border)'}`,
                  borderRadius: 6,
                  textAlign: 'center',
                  minWidth: 72,
                  transition: 'all 0.3s',
                }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: i < authStep ? 'var(--accent3)' : 'var(--text)', fontWeight: 700 }}>{s.char}</div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.6rem', marginTop: 2 }}>click {s.click1} · {s.click2}</div>
                  <div style={{ color: 'var(--accent)', fontSize: '0.65rem' }}>{s.encoded}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Step-through Auth */}
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Authentication Walkthrough
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>Progress</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--accent)' }}>{authStep}/{result.steps.length} chars</span>
              </div>
              <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ width: `${(authStep / result.steps.length) * 100}%`, height: '100%', background: authenticated ? 'var(--accent3)' : 'var(--accent)', borderRadius: 3, transition: 'width 0.3s' }} />
              </div>
            </div>
            {authenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', background: 'rgba(16,185,129,0.1)', border: '1px solid var(--accent3)', borderRadius: 6 }}>
                <CheckCircle size={24} color="var(--accent3)" />
                <div>
                  <div style={{ color: 'var(--accent3)', fontWeight: 600 }}>Authentication Successful</div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.7rem', marginTop: 2 }}>All {result.steps.length} characters verified via TCpC protocol</div>
                </div>
              </div>
            ) : (
              <button className="btn" onClick={stepAuth} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Lock size={12} />
                {authStep < result.steps.length ? `Enter char ${authStep + 1}: "${result.steps[authStep]?.char}"` : 'Complete Auth'}
              </button>
            )}
          </div>

          {/* Comparison Table */}
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Scheme Comparison
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
              <thead>
                <tr>
                  {['Scheme', 'Input Actions', 'Entropy (bits)', 'Shoulder-surf', 'Replay Attack'].map(h => (
                    <th key={h} style={{ textAlign: 'left', color: 'var(--muted)', padding: '0.5rem', fontSize: '0.65rem', textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisons.map((row, i) => (
                  <tr key={i} style={{ background: i === 0 ? 'rgba(0,229,255,0.05)' : 'transparent' }}>
                    <td style={{ padding: '0.5rem', color: i === 0 ? 'var(--accent)' : 'var(--text)', borderBottom: '1px solid var(--border)', fontWeight: i === 0 ? 700 : 400 }}>{row.scheme}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text)', borderBottom: '1px solid var(--border)' }}>{row.clicks}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--accent3)', borderBottom: '1px solid var(--border)' }}>{row.entropy}</td>
                    <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                      <span className={`tag ${row.shoulder === 'Resistant' ? 'tag-green' : row.shoulder === 'Moderate' ? 'tag-amber' : 'tag-red'}`}>{row.shoulder}</span>
                    </td>
                    <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                      <span className={`tag ${row.replay === 'Protected' ? 'tag-green' : 'tag-red'}`}>{row.replay}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
