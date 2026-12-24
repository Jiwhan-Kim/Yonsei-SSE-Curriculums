import type { KeyboardEvent } from 'react'
import { layerById, layers, type Layer, type LayerId } from './layers.ts'
import { useGo, type Route } from './route.tsx'

/** The one control both pages share: pressing a layer's name opens that layer. */
export function LayerButton({ layer, page, open }: { layer: Layer; page: Route['page']; open: boolean }) {
  const go = useGo()
  return <button type="button" data-layer={layer.id} aria-expanded={open} onClick={() => go({ page, layer: layer.id })}>
    <span className="no">{page === 'layers' && open && layer.needs.length > 0 &&
      `${layer.needs.map(id => layerById.get(id)!.no).join(', ')} → `}{layer.no}</span>
    {layer.name} <span className="korean">{layer.korean}</span>
  </button>
}

/** Arrow keys walk up and down the layers. */
export function useSteps(page: Route['page']) {
  const go = useGo()
  return (event: KeyboardEvent) => {
    const way = { ArrowUp: 1, ArrowDown: -1 }[event.key]
    const from = (event.target as HTMLElement).dataset.layer as LayerId | undefined
    const next = way && from ? layers[layerById.get(from)!.no - 1 + way] : undefined
    if (!next) return
    event.preventDefault()
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-layer=${next.id}]`)!.focus()
    go({ page, layer: next.id })
  }
}
