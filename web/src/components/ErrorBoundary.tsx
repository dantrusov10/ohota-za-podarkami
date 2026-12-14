import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: { componentStack?: string }) {
    console.error('UI crash', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="app-shell" style={{ display: 'grid', gap: 16, placeContent: 'center' }}>
          <h1 className="display" style={{ fontSize: 28, margin: 0 }}>
            Упс — что-то сломалось
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            {this.state.error.message}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              this.setState({ error: null })
              window.location.reload()
            }}
          >
            Перезагрузить
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              try {
                const raw = localStorage.getItem('ohota-za-podarkami-v3-live')
                if (raw) {
                  const s = JSON.parse(raw)
                  if (s?.config) s.config.debugDate = null
                  localStorage.setItem('ohota-za-podarkami-v3-live', JSON.stringify(s))
                }
              } catch {
                /* ignore */
              }
              window.location.href = './'
            }}
          >
            Сбросить тест-дату и перезагрузить
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
