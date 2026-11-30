import { Component, type ReactNode } from 'react'

/** Глотает сбой фона/WebGL — игра продолжает работать */
export class SoftBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  componentDidCatch(error: Error) {
    console.error('SoftBoundary swallowed', error)
  }

  render() {
    if (this.state.broken) return null
    return this.props.children
  }
}
