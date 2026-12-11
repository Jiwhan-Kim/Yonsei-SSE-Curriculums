import { useEffect, useRef } from 'react'

// Isometric package drawing in board coordinates. Each trace ends at a plated via.
export function ChipIllustration() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const draw = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 3)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(canvas.width / 560, 0, 0, canvas.height / 216, 0, 0)
      const project = (x: number, y: number, z = 0) => [305 + (x - y) * 0.94, 128 + (x + y) * 0.43 - z]
      const shape = (points: number[][], stroke: string, fill?: string, weight = 1) => {
        ctx.beginPath()
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
        if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill() }
        ctx.lineWidth = weight; ctx.strokeStyle = stroke; ctx.stroke()
      }
      for (let side = 0; side < 4; side++) {
        const rotate = (x: number, y: number, z = 0) => {
          for (let n = 0; n < side; n++) [x, y] = [-y, x]
          return project(x, y, z)
        }
        for (let i = 0; i < 17; i++) {
          const y = -68 + 8.5 * i
          const x = 106 + Math.abs(i - 8) * 4.2
          const offset = (i - 8) * 5
          const tip = rotate(x + 48 + (i * 17 % 69), y + offset)
          shape([rotate(76, y), rotate(x, y), rotate(x + Math.abs(offset), y + offset), tip], i % 4 === 0 ? '#418da9' : '#2b5878', undefined, 0.9)
          ctx.beginPath(); ctx.arc(tip[0], tip[1], 2.1, 0, Math.PI * 2)
          ctx.fillStyle = '#173c57'; ctx.fill(); ctx.strokeStyle = '#57a2b6'; ctx.stroke()
          shape([rotate(74, y, 4), rotate(82, y, 4), rotate(86, y), rotate(91, y)], '#7ab9bf', undefined, 2)
        }
      }
      const top = (size: number, z: number, stroke: string, fill?: string) => {
        const corners = [[-size,-size],[size,-size],[size,size],[-size,size],[-size,-size]]
        shape(corners.map(([x,y]) => project(x,y,z)), stroke, fill)
      }
      for (const [size, z, depth, face] of [[77,10,9,'#24516c'], [64,21,10,'#34627a'], [50,31,8,'#468096']] as const) {
        const border = '#78afbc'
        shape([project(-size,size,z),project(size,size,z),project(size,size,z-depth),project(-size,size,z-depth)], border, '#183b54')
        shape([project(size,size,z),project(size,-size,z),project(size,-size,z-depth),project(size,size,z-depth)], border, '#234e68')
        top(size, z, border, face)
        top(size - 4, z + 0.3, '#77a9b4')
      }
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const x = -39 + 20 * col, y = -39 + 20 * row
          shape([[x,y],[x+16,y],[x+16,y+16],[x,y+16]].map(([a,b]) => project(a,b,32)), '#95cbca', (col + row) % 3 ? '#34677f' : '#578c98')
          for (let k = 3; k < 15; k += 4) {
            shape([project(x+k,y+2,32),project(x+k,y+14,32)], '#699ca8', undefined, 0.7)
          }
        }
      }
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    draw()
    return () => observer.disconnect()
  }, [])
  return <canvas className="chip-art" ref={ref} aria-hidden="true" />
}
