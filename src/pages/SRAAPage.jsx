import { useState } from 'react'
import { runSRAA, DEFAULT_NODES, DEFAULT_LB_REQUESTS } from '../utils/simulation'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid } from 'recharts'
import { Play, RotateCcw, ArrowRight } from 'lucide-react'

export default function SRAAPage() {
  const [variant, setVariant] = useState('request')
  const [resultA, setResultA] = useState(null)
  const [resultB, setResultB] = useState(null)
  const [ran, setRan] = useState(false)

  function run() {
    const a = runSRAA(DEFAULT_NODES, DEFAULT_LB_REQUESTS, 'request')
    const b = runSRAA(DEFAULT_NODES, DEFAULT_LB_REQUESTS, 'release')
    setResultA(a)
    setResultB(b)
    setRan(true)
  }

  function reset() { setResultA(null); setResultB(null); setRan(false) }

  const active = variant === 'request' ? resultA : resultB

  const logTypeColor = { transfer: 'var(--accent)', offload: 'var(--warn)', local: 'var(--muted)' }

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--accent)', fontWeight: 700 }}>
            SRAA — Sender Receiver Agreed Algorithm
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
            Dynamic load balancing across IoT resource nodes
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {ran && <button className="btn" onClick={reset}><RotateCcw size={12} style={{ marginRight: 4 }} />Reset</button>}
          <button className="btn btn-success" onClick={run}><Play size={12} style={{ marginRight: 4 }} />Run Both Variants</button>
        </div>
      </div>

      {/* Nodes Info */}
      <div className="card">
        <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Network Nodes
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
          {DEFAULT_NODES.map(n => (
            <div key={n.id} style={{ padding: '0.75rem', background: 'var(--surface2)', borderRadius: 6 }}>
              <div style={{ color: 'var(--accent)', fontSize: '0.7rem', marginBottom: '0.4rem' }}>{n.name}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                Initial: <span style={{ color: 'var(--text)' }}>{n.initialLoad}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                Threshold: <span style={{ color: 'var(--warn)' }}>{n.threshold}</span>
              </div>
              <div style={{ marginTop: '0.5rem', height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ width: `${(n.initialLoad / n.threshold) * 100}%`, height: '100%', background: n.initialLoad > n.threshold * 0.8 ? 'var(--danger)' : 'var(--accent3)', borderRadius: 2 }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {ran && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeSlideIn 0.4s ease' }}>
          {/* Variant Toggle */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['request', 'release'].map(v => (
              <button
                key={v}
                onClick={() => setVariant(v)}
                style={{
                  padding: '0.4rem 1.2rem',
                  borderRadius: 4,
                  border: `1px solid ${variant === v ? 'var(--accent)' : 'var(--border)'}`,
                  background: variant === v ? 'rgba(0,229,255,0.1)' : 'transparent',
                  color: variant === v ? 'var(--accent)' : 'var(--muted)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  transition: 'all 0.2s',
                }}
              >
                {v}-initiated
              </button>
            ))}
          </div>

          {active && (
            <>
              {/* Node Final Load Chart */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="card">
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Final Node Load Distribution
                  </div>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={active.nodes} margin={{ left: -20 }}>
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 4, fontFamily: 'JetBrains Mono', fontSize: 11 }} />
                      <Bar dataKey="load" radius={[3, 3, 0, 0]}>
                        {active.nodes.map((n, i) => (
                          <Cell key={i} fill={n.load > n.threshold ? '#ef4444' : n.load > n.threshold * 0.7 ? '#f59e0b' : '#10b981'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Comparison Chart */}
                <div className="card">
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Request vs Release Variant — Load Comparison
                  </div>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={resultA.nodes.map((n, i) => ({ name: n.name, 'Request-Init': n.load, 'Release-Init': resultB.nodes[i].load }))} margin={{ left: -20 }}>
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 4, fontFamily: 'JetBrains Mono', fontSize: 11 }} />
                      <Bar dataKey="Request-Init" fill="var(--accent)" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="Release-Init" fill="var(--accent2)" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Event Log */}
              <div className="card">
                <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Event Log — {variant}-initiated ({active.log.length} events)
                </div>
                <div style={{ maxHeight: '220px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                  {active.log.map((e, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.35rem 0.5rem', background: 'var(--surface2)', borderRadius: 3, fontSize: '0.72rem' }}>
                      <span style={{ color: 'var(--muted)', minWidth: 28 }}>#{e.step}</span>
                      <span className={`tag tag-${e.type === 'transfer' ? 'cyan' : e.type === 'offload' ? 'amber' : 'purple'}`}>{e.type}</span>
                      {e.type === 'local'
                        ? <span style={{ color: 'var(--muted)' }}>processed locally on <span style={{ color: 'var(--text)' }}>{e.node}</span></span>
                        : <span style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ color: 'var(--text)' }}>{e.from}</span>
                            <ArrowRight size={11} />
                            <span style={{ color: 'var(--text)' }}>{e.to}</span>
                          </span>
                      }
                      <span style={{ marginLeft: 'auto', color: 'var(--accent)', minWidth: 50, textAlign: 'right' }}>+{e.weight} u</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
