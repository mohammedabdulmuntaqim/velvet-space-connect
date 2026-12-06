import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('The page crashed:', error)
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div className="flex min-h-screen items-center justify-center bg-page px-4 text-center text-ink">
        <div>
          <p className="font-display text-5xl font-bold text-velvet">Oops</p>
          <h1 className="mt-4 text-2xl font-semibold">Something went wrong</h1>
          <p className="mt-2 text-ink/70">Please go back to the home page and try again.</p>
          <button onClick={() => window.location.assign('/')} className="btn-primary mt-6">
            Go to the home page
          </button>
        </div>
      </div>
    )
  }
}