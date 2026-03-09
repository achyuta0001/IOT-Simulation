import { useState } from 'react'
import { Cpu, GitBranch, BarChart2, Shield, Activity } from 'lucide-react'
import RDSAPage from './pages/RDSAPage'
import GameTheoryPage from './pages/GameTheoryPage'
import SRAAPage from './pages/SRAAPage'
import TCpCPage from './pages/TCpCPage'

const NAV = [
  { id: 'rdsa',       label: 'RDSA',       sub: 'Resource Scheduling',    icon: Cpu,       color: '#00e5ff' },
  { id: 'gametheory', label: 'Game Theory', sub: 'Nash Equilibrium',       icon: GitBranch, color: '#a78bfa' },
  { id: 'sraa',       label: 'SRAA',        sub: 'Load Balancing',         icon: BarChart2, color: '#10b981' },
  { id: 'tcpc',       label: 'TCpC',        sub: 'Auth Security',          icon: Shield,    color: '#f59e0b' },
]

export default function App() {
  const [page, setPage] = useState('rdsa')

  const ActivePage = {
    rdsa: RDSAPage,
    gametheory: GameTheoryPage,
    sraa: SRAAPage,
    tcpc: TCpCPage,
  }[page]

  return (
    <div className="grid-bg" style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220,
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.5rem 0',
        position: 'sticky',
        top: 0,
        height: '100vh',
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '0 1.25rem 1.5rem', borderBottom: '1px solid var(--border)', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <Activity size={16} color="var(--accent)" />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.05em' }}>IoT SIM</span>
          </div>
          <div style={{ fontSize: '0.6rem', color: 'var(--muted)', lineHeight: 1.5 }}>
            Dynamic Resource Management<br />Simulation Dashboard
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {NAV.map(n => {
            const Icon = n.icon
            const active = page === n.id
            return (
              <button
                key={n.id}
                onClick={() => setPage(n.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.65rem 0.75rem',
                  borderRadius: 6,
                  border: active ? `1px solid ${n.color}30` : '1px solid transparent',
                  background: active ? `${n.color}10` : 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.18s',
                  width: '100%',
                }}
              >
                <Icon size={15} color={active ? n.color : '#475569'} />
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: active ? n.color : 'var(--text)', fontWeight: active ? 600 : 400 }}>{n.label}</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--muted)', marginTop: 1 }}>{n.sub}</div>
                </div>
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: '1rem 1.25rem 0', borderTop: '1px solid var(--border)', fontSize: '0.6rem', color: 'var(--muted)' }}>
          <div>PhD Synopsis Simulation</div>
          <div style={{ color: 'var(--border)', marginTop: 2 }}>Sumathi GK · MGU 2025</div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', minWidth: 0 }}>
        <ActivePage key={page} />
      </main>
    </div>
  )
}
