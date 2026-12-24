import { createContext, useContext, type AnchorHTMLAttributes } from 'react'
import { isLayer, type LayerId } from './layers.ts'
import { nodeById } from './courses.ts'

export interface Route { page: 'layers' | 'courses'; layer: LayerId; course?: string }

/** #/layers/analog · #/courses/analog · #/courses/analog/SYS3002 */
export function readRoute(hash: string): Route {
  const [, page, layer, course] = hash.match(/^#\/(layers|courses)(?:\/(\w+))?(?:\/([\w-]+))?$/) ?? []
  const route: Route = { page: page === 'courses' ? page : 'layers', layer: isLayer(layer) ? layer : 'analog' }
  return page === 'courses' && nodeById.has(course) ? { ...route, course } : route
}
export const hrefOf = ({ page, layer, course }: Route) => ['#', page, layer, course].filter(Boolean).join('/')

export type Go = (route: Route) => void
export const Router = createContext<Go>(() => {})
export const useGo = () => useContext(Router)

export function To({ route, ...rest }: { route: Route } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = useGo()
  return <a {...rest} href={hrefOf(route)} onClick={event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    go(route)
  }}/>
}
