import { Fragment } from 'react'
import type { Pin } from './layers.ts'

const symbol = /([A-Za-z])_([A-Za-z]+)/g
/** V_th is typed plainly in the data and set as an italic letter with a subscript here. */
export function Term({ children }: { children: string }) {
  const parts = children.split(symbol)
  return parts.map((part, i) => i % 3 === 0 ? <Fragment key={i}>{part}</Fragment>
    : i % 3 === 1 ? <span key={i} className="symbol"><i>{part}</i><sub>{parts[i + 1]}</sub></span> : null)
}
export function TermList({ pins }: { pins: Pin[] }) {
  return pins.map((pin, i) => <Fragment key={pin.term}>{i > 0 && ', '}<span className="whole"><Term>{pin.term}</Term></span></Fragment>)
}
