import { useState } from 'react'
import { runRDSA, DEFAULT_RESOURCES, DEFAULT_REQUESTS } from '../utils/simulation'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Play, RotateCcw, Plus, Trash2 } from 'lucide-react'

const COLOR_MAP = { low: '#64748b', medium: '#f59e0b', high: '#00e5ff' }

export default function RDSAPage() {
  const [resources, setResources] = useState(DEFAULT_RESOURCES)
  const [requests, setRequests] = useState(DEFAULT_REQUESTS)
  const [result, setResult] = useState(null)
  const [ran, setRan] = useState(false)

  function run() {
    const r = runRDSA(resources, requests)
    setResult(r)
    setRan(true)
  }

  function reset() { setResult(null); setRan(false) }

  function addResource() {
    const id = `R${resources.length + 1}`
    setResources(prev => [...prev, { id, name: `Node ${id}`, capacity: 100 }])
  }

  function removeResource(id) {
    setResources(prev => prev.filter(r => r.id !== id))
  }

  function updateResource(id, field, value) {
    setResources(prev => prev.map(r => r.id === id ? { ...r, [field]: field === 'capacity' ? Number(value) : value } : r))
  }

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--accent)', fontWeight: 700 }}>
            RDSA — Resource Deployment & Scheduling
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
            Best-fit bin packing algorithm for IoT task allocation
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {ran && <button className="btn" onClick={reset}><RotateCcw size={12} style={{ marginRight: 4 }} />Reset</button>}
          <button className="btn btn-success" onClick={run}><Play size={12} style={{ marginRight: 4 }} />Run RDSA</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Resources Panel */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Resources ({resources.length})
            </span>
            <button className="btn" onClick={addResource}><Plus size={11} style={{ marginRight: 3 }} />Add</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '260px', overflowY: 'auto' }}>
            {resources.map(r => (
              <div key={r.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.5rem', background: 'var(--surface2)', borderRadius: 4 }}>
                <span style={{ color: 'var(--muted)', fontSize: '0.65rem', width: 24 }}>{r.id}</span>
                <input
                  value={r.name}
                  onChange={e => updateResource(r.id, 'name', e.target.value)}
                  style={{ flex: 1, background: 'transparent', border: '1px solid var(--border)', borderRadius: 3, padding: '3px 8px', color: 'var(--text)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}
                />
                <input
                  type="number"
                  value={r.capacity}
                  onChange={e => updateResource(r.id, 'capacity', e.target.value)}
                  style={{ width: 70, background: 'transparent', border: '1px solid var(--border)', borderRadius: 3, padding: '3px 8px', color: 'var(--accent)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', textAlign: 'right' }}
                />
                <button onClick={() => removeResource(r.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Requests Panel */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Task Requests ({requests.length})
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '260px', overflowY: 'auto' }}>
            {requests.map(req => (
              <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0.75rem', background: 'var(--surface2)', borderRadius: 4 }}>
                <span style={{ color: 'var(--muted)', fontSize: '0.7rem' }}>{req.name}</span>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className={`tag tag-${req.priority === 'high' ? 'cyan' : req.priority === 'medium' ? 'amber' : 'purple'}`}>{req.priority}</span>
                  <span style={{ color: 'var(--accent)', fontSize: '0.7rem', minWidth: 40, textAlign: 'right' }}>{req.demand} u</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeSlideIn 0.4s ease' }}>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            {[
              { label: 'Tasks Allocated', value: `${result.allocated}/${result.total}`, color: 'var(--accent3)' },
              { label: 'Success Rate', value: `${Math.round((result.allocated / result.total) * 100)}%`, color: 'var(--accent)' },
              { label: 'Avg Utilization', value: `${Math.round(result.utilization.reduce((a, u) => a + u.util, 0) / result.utilization.length)}%`, color: 'var(--warn)' },
            ].map(s => (
              <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                <div style={{ color: s.color, fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800 }}>{s.value}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.7rem', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Resource Utilization
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={result.utilization} margin={{ left: -20 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 4, fontFamily: 'JetBrains Mono', fontSize: 12 }}
                  formatter={(v) => [`${v}%`, 'Utilization']}
                />
                <Bar dataKey="util" radius={[3, 3, 0, 0]}>
                  {result.utilization.map((u) => (
                    <Cell key={u.id} fill={u.util > 80 ? '#ef4444' : u.util > 50 ? '#f59e0b' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Allocation Table */}
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Allocation Log
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem' }}>
              {['Task', 'Demand', 'Assigned To', 'Status'].map(h => (
                <div key={h} style={{ color: 'var(--muted)', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border)' }}>{h}</div>
              ))}
              {result.allocations.map(a => (
                <>
                  <div key={a.id + 'n'} style={{ fontSize: '0.75rem', padding: '0.3rem 0' }}>{a.name}</div>
                  <div key={a.id + 'd'} style={{ fontSize: '0.75rem', color: 'var(--accent)', padding: '0.3rem 0' }}>{a.demand} u</div>
                  <div key={a.id + 'r'} style={{ fontSize: '0.75rem', color: 'var(--muted)', padding: '0.3rem 0' }}>{a.resource || '—'}</div>
                  <div key={a.id + 's'} style={{ padding: '0.3rem 0' }}>
                    <span className={`tag ${a.allocated ? 'tag-green' : 'tag-red'}`}>{a.allocated ? 'OK' : 'FAILED'}</span>
                  </div>
                </>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
