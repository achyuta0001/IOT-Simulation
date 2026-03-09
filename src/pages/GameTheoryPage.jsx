import { useState } from 'react'
import { computePayoffMatrix, DEFAULT_PROVIDERS, DEFAULT_STRATEGIES } from '../utils/simulation'
import { Play, RotateCcw, Info } from 'lucide-react'

export default function GameTheoryPage() {
  const [providers] = useState(DEFAULT_PROVIDERS)
  const [strategies] = useState(DEFAULT_STRATEGIES)
  const [result, setResult] = useState(null)
  const [ran, setRan] = useState(false)

  function run() {
    const r = computePayoffMatrix(providers, strategies)
    setResult(r)
    setRan(true)
  }

  function reset() { setResult(null); setRan(false) }

  const maxPayoff = result ? Math.max(...result.matrix.flatMap(r => r.payoffs)) : 0
  const minPayoff = result ? Math.min(...result.matrix.flatMap(r => r.payoffs)) : 0

  function cellColor(val) {
    if (!result) return 'transparent'
    const t = (val - minPayoff) / (maxPayoff - minPayoff + 0.001)
    if (t > 0.7) return 'rgba(16,185,129,0.15)'
    if (t > 0.4) return 'rgba(245,158,11,0.1)'
    return 'rgba(239,68,68,0.1)'
  }

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--accent)', fontWeight: 700 }}>
            Game Theory — Payoff Matrix & Nash Equilibrium
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
            Non-cooperative resource allocation strategy analysis
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {ran && <button className="btn" onClick={reset}><RotateCcw size={12} style={{ marginRight: 4 }} />Reset</button>}
          <button className="btn btn-success" onClick={run}><Play size={12} style={{ marginRight: 4 }} />Compute</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="card">
          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Providers</div>
          {providers.map((p, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.75rem' }}>
              <span>{p.name}</span>
              <span style={{ color: 'var(--muted)' }}>eff: <span style={{ color: 'var(--accent3)' }}>{p.efficiency}</span> · demand: <span style={{ color: 'var(--warn)' }}>{p.demandFactor}</span></span>
            </div>
          ))}
        </div>
        <div className="card">
          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Strategies</div>
          {strategies.map((s, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.75rem' }}>
              <span>{s.name}</span>
              <span style={{ color: 'var(--muted)' }}>value: <span style={{ color: 'var(--accent)' }}>{s.value}</span> · cost: <span style={{ color: 'var(--danger)' }}>{s.cost}</span></span>
            </div>
          ))}
        </div>
      </div>

      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeSlideIn 0.4s ease' }}>
          {/* Payoff Matrix */}
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Payoff Matrix
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', color: 'var(--muted)', padding: '0.5rem', fontSize: '0.65rem', textTransform: 'uppercase' }}>Provider ↓ / Strategy →</th>
                  {result.strategies.map(s => (
                    <th key={s.name} style={{ textAlign: 'center', color: 'var(--accent)', padding: '0.5rem', fontSize: '0.75rem' }}>{s.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.matrix.map((row, i) => {
                  const maxVal = Math.max(...row.payoffs)
                  return (
                    <tr key={i}>
                      <td style={{ color: 'var(--text)', padding: '0.5rem', borderTop: '1px solid var(--border)' }}>{row.provider}</td>
                      {row.payoffs.map((val, j) => (
                        <td key={j} style={{ textAlign: 'center', padding: '0.5rem', borderTop: '1px solid var(--border)', background: cellColor(val), fontWeight: val === maxVal ? 700 : 400, color: val === maxVal ? 'var(--accent3)' : 'var(--text)' }}>
                          {val > 0 ? '+' : ''}{val}
                          {val === maxVal && <span style={{ marginLeft: 4, fontSize: '0.6rem' }}>★</span>}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div style={{ marginTop: '0.75rem', fontSize: '0.65rem', color: 'var(--muted)', display: 'flex', gap: '1rem' }}>
              <span>★ = Best response for that provider</span>
              <span style={{ color: 'var(--accent3)' }}>■ High payoff</span>
              <span style={{ color: 'var(--warn)' }}>■ Medium</span>
              <span style={{ color: 'var(--danger)' }}>■ Low payoff</span>
            </div>
          </div>

          {/* Nash Equilibrium */}
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Nash Equilibrium Results <Info size={12} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              {result.nashStrategies.map((n, i) => (
                <div key={i} style={{ padding: '1rem', background: 'var(--surface2)', borderRadius: 6, borderLeft: '2px solid var(--accent)' }}>
                  <div style={{ color: 'var(--muted)', fontSize: '0.65rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>{n.provider}</div>
                  <div style={{ color: 'var(--accent)', fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700 }}>{n.bestStrategy}</div>
                  <div style={{ color: 'var(--accent3)', fontSize: '0.75rem', marginTop: '0.25rem' }}>Payoff: {n.payoff > 0 ? '+' : ''}{n.payoff}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(0,229,255,0.05)', borderRadius: 4, fontSize: '0.75rem', color: 'var(--muted)', borderLeft: '2px solid var(--accent)' }}>
              <strong style={{ color: 'var(--accent)' }}>Interpretation: </strong>
              Each provider independently selects the strategy that maximizes their own payoff. No provider has incentive to unilaterally deviate — this is the Nash Equilibrium point.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
