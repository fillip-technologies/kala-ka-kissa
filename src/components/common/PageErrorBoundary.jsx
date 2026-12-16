import { Component } from 'react'

export default class PageErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    console.error('Page failed to render:', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    const home = window.location.pathname.startsWith('/admin') ? '/admin/' : '/'
    return (
      <main role="alert" style={{ maxWidth: 640, margin: '64px auto', padding: 24, fontFamily: 'sans-serif', color: '#221c19', background: '#fff' }}>
        <h1>This page could not load</h1>
        <p>Please reload the page and try again.</p>
        <button type="button" onClick={() => window.location.reload()}>Reload page</button>
        {' · '}<a href={home}>Go to dashboard</a>
      </main>
    )
  }
}
