import React, { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Rotate3D } from 'lucide-react'

export function Sculpture({ t }) {
  const container = useRef(null),
    api = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const el = container.current
    let cancelled = false
    const load = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        load.disconnect()
        try {
          const { mount } = await import('./studio.js')
          if (!cancelled) api.current = mount(el, setReady)
        } catch {
          setReady(false)
        }
      },
      { rootMargin: '240px' },
    )
    load.observe(el)
    return () => {
      cancelled = true
      load.disconnect()
      api.current?.dispose()
    }
  }, [])
  return (
    <div className="sculpture">
      <div ref={container} className="stage" role="img" aria-label={t.goat}>
        {!ready && <img fetchPriority="low" src="/images/portrait.webp" alt="" />}
      </div>
      {ready && (
        <div className="turn">
          <button aria-label={t.left} onClick={() => api.current.rotate(-1)}>
            <ChevronLeft size={17} />
          </button>
          <Rotate3D size={19} />
          {t.turn}
          <button aria-label={t.right} onClick={() => api.current.rotate(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  )
}
