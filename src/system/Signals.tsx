import { createContext, useContext, useState, type ReactNode } from 'react'

// The half adder and the standalone inverter are independently controllable.
const initial = { a: true, b: false, high: true }
const Signals = createContext<(typeof initial & { flip: (bit: keyof typeof initial) => void }) | null>(null)

export function SignalProvider({ children }: {children: ReactNode}) {
  const [bits, setBits] = useState(initial)
  function flip(bit: keyof typeof initial) {
    setBits(values => ({ ...values, [bit]: !values[bit] }))
  }
  return <Signals.Provider value={{ ...bits, flip }}>{children}</Signals.Provider>
}

export function useSignals() {
  return useContext(Signals)!
}
