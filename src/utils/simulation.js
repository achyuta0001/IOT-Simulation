// ─── RDSA: Resource Deployment & Scheduling Algorithm ───────────────────────
export function runRDSA(resources, requests) {
  const result = []
  const available = resources.map(r => ({ ...r, used: 0 }))

  for (const req of requests) {
    // Find best-fit resource (minimizes waste)
    const candidates = available.filter(r => r.capacity - r.used >= req.demand)
    if (candidates.length === 0) {
      result.push({ ...req, allocated: false, resource: null })
      continue
    }
    candidates.sort((a, b) => (a.capacity - a.used) - (b.capacity - b.used))
    const chosen = candidates[0]
    chosen.used += req.demand
    result.push({ ...req, allocated: true, resource: chosen.id })
  }

  const utilization = available.map(r => ({
    id: r.id,
    name: r.name,
    capacity: r.capacity,
    used: r.used,
    util: r.capacity > 0 ? Math.round((r.used / r.capacity) * 100) : 0,
  }))

  const allocated = result.filter(r => r.allocated).length
  return { allocations: result, utilization, allocated, total: requests.length }
}

// ─── Game Theory: Payoff Matrix & Nash Equilibrium ──────────────────────────
export function computePayoffMatrix(providers, strategies) {
  const matrix = []
  for (const p of providers) {
    const row = []
    for (const s of strategies) {
      // Payoff = (strategy_value * provider_efficiency) - cost * demand_factor
      const payoff = +(
        s.value * p.efficiency - s.cost * p.demandFactor + (Math.random() * 2 - 1)
      ).toFixed(2)
      row.push(payoff)
    }
    matrix.push({ provider: p.name, payoffs: row })
  }

  // Find Nash Equilibrium: each provider's best response
  const nashStrategies = matrix.map(row => {
    const maxIdx = row.payoffs.indexOf(Math.max(...row.payoffs))
    return { provider: row.provider, bestStrategy: strategies[maxIdx].name, payoff: Math.max(...row.payoffs) }
  })

  return { matrix, nashStrategies, strategies }
}

// ─── SRAA: Sender Receiver Agreed Algorithm ──────────────────────────────────
export function runSRAA(nodes, requests, variant = 'request') {
  const state = nodes.map(n => ({ ...n, load: n.initialLoad || 0, processed: 0 }))
  const log = []
  let step = 0

  for (const req of requests) {
    step++
    if (variant === 'request') {
      // Request-initiated: sender finds least loaded receiver
      const sender = state.find(n => n.id === req.senderId) || state[0]
      const receiver = [...state]
        .filter(n => n.id !== sender.id)
        .sort((a, b) => a.load - b.load)[0]

      if (receiver && receiver.load < receiver.threshold) {
        receiver.load += req.weight
        receiver.processed++
        log.push({ step, type: 'transfer', from: sender.name, to: receiver.name, weight: req.weight, variant })
      } else {
        sender.load += req.weight
        sender.processed++
        log.push({ step, type: 'local', node: sender.name, weight: req.weight, variant })
      }
    } else {
      // Release-initiated: overloaded node offloads
      const overloaded = state.filter(n => n.load > n.threshold)
      if (overloaded.length > 0) {
        const src = overloaded[0]
        const dst = [...state].filter(n => n.id !== src.id).sort((a, b) => a.load - b.load)[0]
        src.load -= req.weight
        dst.load += req.weight
        dst.processed++
        log.push({ step, type: 'offload', from: src.name, to: dst.name, weight: req.weight, variant })
      } else {
        const target = state.find(n => n.id === req.senderId) || state[0]
        target.load += req.weight
        target.processed++
        log.push({ step, type: 'local', node: target.name, weight: req.weight, variant })
      }
    }
  }

  return { nodes: state, log, variant }
}

// ─── TCpC: Two Clicks per Character Authentication ──────────────────────────
export function simulateTCpC(password) {
  const chars = password.split('')
  const steps = chars.map((ch, i) => {
    const click1 = Math.floor(ch.charCodeAt(0) / 16)
    const click2 = ch.charCodeAt(0) % 16
    return { index: i + 1, char: ch === ' ' ? '(space)' : ch, click1, click2, encoded: `${click1}-${click2}` }
  })
  const totalClicks = password.length * 2
  const entropy = password.length * Math.log2(256)
  return { steps, totalClicks, entropy: entropy.toFixed(1), length: password.length }
}

// ─── Default simulation data ─────────────────────────────────────────────────
export const DEFAULT_RESOURCES = [
  { id: 'R1', name: 'Edge Node A', capacity: 100 },
  { id: 'R2', name: 'Edge Node B', capacity: 80 },
  { id: 'R3', name: 'Cloud VM 1', capacity: 200 },
  { id: 'R4', name: 'Cloud VM 2', capacity: 150 },
  { id: 'R5', name: 'Fog Node X', capacity: 60 },
]

export const DEFAULT_REQUESTS = Array.from({ length: 15 }, (_, i) => ({
  id: `T${i + 1}`,
  name: `Task-${i + 1}`,
  demand: Math.floor(Math.random() * 50) + 10,
  priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
}))

export const DEFAULT_PROVIDERS = [
  { name: 'Provider A', efficiency: 0.9, demandFactor: 0.5 },
  { name: 'Provider B', efficiency: 0.7, demandFactor: 0.4 },
  { name: 'Provider C', efficiency: 0.85, demandFactor: 0.6 },
]

export const DEFAULT_STRATEGIES = [
  { name: 'Aggressive', value: 10, cost: 3 },
  { name: 'Moderate', value: 7, cost: 2 },
  { name: 'Conservative', value: 4, cost: 1 },
]

export const DEFAULT_NODES = [
  { id: 'N1', name: 'Node Alpha', initialLoad: 20, threshold: 70 },
  { id: 'N2', name: 'Node Beta',  initialLoad: 45, threshold: 70 },
  { id: 'N3', name: 'Node Gamma', initialLoad: 10, threshold: 70 },
  { id: 'N4', name: 'Node Delta', initialLoad: 60, threshold: 70 },
]

export const DEFAULT_LB_REQUESTS = Array.from({ length: 12 }, (_, i) => ({
  id: `R${i + 1}`,
  senderId: `N${(i % 4) + 1}`,
  weight: Math.floor(Math.random() * 20) + 5,
}))
