import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode; label?: string }
type State = { broken: boolean; gen: number }

/** Ловит сбой фона, но через секунду пробует поднять сцену снова */
export class SoftBoundary extends Component<Props, State> {
  state: State = { broken: false, gen: 0 }
  private timer: number | null = null

  static getDerivedStateFromError() {
    return { broken: true }
  }

  componentDidCatch(error: Error) {
    console.error(`SoftBoundary(${this.props.label ?? 'scene'})`, error)
    if (this.timer != null) window.clearTimeout(this.timer)
    this.timer = window.setTimeout(() => {
      this.setState((s) => ({ broken: false, gen: s.gen + 1 }))
    }, 1200)
  }

  componentWillUnmount() {
    if (this.timer != null) window.clearTimeout(this.timer)
  }

  render() {
    if (this.state.broken) return null
    // Без лишней обёртки без размеров — иначе absolute-сцена теряет якорь
    return (
      <div key={this.state.gen} className="soft-boundary-root">
        {this.props.children}
      </div>
    )
  }
}
