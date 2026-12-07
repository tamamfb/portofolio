import { useEffect } from 'react'

// Writes the pointer position as --px and --py (each -1..1, 0 at the centre of
// the window) on the element, eased each frame, so CSS can move layers by depth.
// Off for touch screens and for people who ask for reduced motion.
export default function useMouseParallax(ref, ease = 0.08) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fine = window.matchMedia('(pointer: fine)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || calm.matches) return

    let tx = 0, ty = 0, x = 0, y = 0, raf = 0

    const tick = () => {
      x += (tx - x) * ease
      y += (ty - y) * ease
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      // keep animating until we have settled on the target
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(tick) : 0
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick) }

    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
      wake()
    }
    const onLeave = () => { tx = 0; ty = 0; wake() }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      el.style.removeProperty('--px')
      el.style.removeProperty('--py')
    }
  }, [ref, ease])
}
