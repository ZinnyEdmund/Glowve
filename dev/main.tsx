import { createRoot } from 'react-dom/client'
import { Component } from 'react'
import type { ReactNode } from 'react'
import Analytics from '../src/pages/Analytics'
import '../src/index.css'

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidCatch(error: Error) {
    const pre = document.createElement('pre')
    pre.className = 'render-error'
    pre.textContent = 'RENDER ERROR: ' + (error.stack || error.message)
    document.body.appendChild(pre)
  }
  render() {
    if (this.state.error) return <pre className="render-error">{String(this.state.error.stack)}</pre>
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <Boundary>
    <Analytics />
  </Boundary>
)
