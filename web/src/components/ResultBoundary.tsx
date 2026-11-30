import { Component, type ReactNode } from 'react'

/** Ловит падение только экрана результата — не роняет всё приложение */
export class ResultBoundary extends Component<
  { children: ReactNode; onReset?: () => void },
  { error: Error | null }
> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error('ResultModal crash', error)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="modal-backdrop">
          <div className="modal-sheet hit-sheet result-sheet-safe">
            <p className="status-chip ready">Попадание!</p>
            <h2 className="display" style={{ margin: '8px 0', fontSize: 30, textAlign: 'center' }}>
              Коробка открыта
            </h2>
            <p className="muted hero-sub" style={{ textAlign: 'center' }}>
              Экран результата сбойнул, но ход уже записан. Продолжай — клетка на поле отмечена.
            </p>
            <p className="muted" style={{ fontSize: 12, textAlign: 'center' }}>
              {this.state.error.message}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 16 }}
              onClick={() => {
                this.setState({ error: null })
                this.props.onReset?.()
              }}
            >
              Продолжить
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
