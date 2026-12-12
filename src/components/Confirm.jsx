import { createContext, useCallback, useContext, useState } from 'react'

const Ctx = createContext(null)

export function ConfirmProvider({ children }) {
  const [req, setReq] = useState(null)
  const confirm = useCallback(
    (opts) => new Promise((resolve) => setReq({ ...opts, resolve })),
    [],
  )
  const close = (ok) => {
    req?.resolve(ok)
    setReq(null)
  }
  return (
    <Ctx.Provider value={confirm}>
      {children}
      {req && (
        <div className="fixed inset-0 z-[60] grid place-items-center p-6" role="alertdialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink/50" onClick={() => close(false)} />
          <div className="relative w-full max-w-sm rounded-3xl border-2 border-ink bg-card p-6 shadow-token">
            <h2 className="text-lg font-bold">{req.title}</h2>
            {req.message && <p className="mt-2 text-ink-soft">{req.message}</p>}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button onClick={() => close(false)} className="h-12 rounded-2xl bg-chip font-semibold active:bg-chip-strong">
                {req.cancelLabel ?? 'Cancelar'}
              </button>
              <button
                onClick={() => close(true)}
                className={`h-12 rounded-2xl font-semibold ${req.danger ? 'bg-neg text-white active:bg-neg-strong' : 'bg-accent text-white active:bg-accent-strong'}`}
              >
                {req.confirmLabel ?? 'Aceptar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  )
}

export const useConfirm = () => useContext(Ctx)
