import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, List, Pause, Play, X } from '@phosphor-icons/react'
import { scrollState } from './state'

const NAV = [
  { label: 'Temples', kanji: '寺', href: '#sanmon' },
  { label: 'Gardens', kanji: '庭', href: '#gardens' },
  { label: 'Rituals', kanji: '祭', href: '#craft' },
  { label: 'Afterlight', kanji: '残光', href: '#afterlight' },
]

const TICKS = [
  { id: 'hero', label: 'Chapter 00, The Hidden Gate' },
  { id: 'sanmon', label: 'Chapter 01, Sanmon' },
  { id: 'gardens', label: 'Chapter 02, Still Gardens' },
  { id: 'craft', label: 'Chapter 03, Sacred Craft' },
  { id: 'afterlight', label: 'Chapter 04, Afterlight' },
  { id: 'colophon', label: 'Colophon' },
]

const CHAPTERS = [
  { n: '01', title: 'Threshold', kanji: '門', mins: 14, line: 'Cross under the vermilion beams and leave the road behind you.' },
  { n: '02', title: 'Lantern Light', kanji: '灯', mins: 18, line: 'Stone lanterns wake one by one along the worn approach.' },
  { n: '03', title: 'Still Water', kanji: '水', mins: 21, line: 'A pond holds the moon so carefully it barely dares to ripple.' },
  { n: '04', title: 'Pine Shadow', kanji: '松', mins: 17, line: 'Old pines lean over the path and slow your breathing down.' },
  { n: '05', title: 'Afterlight', kanji: '残光', mins: 22, line: 'The hall glows amber long after the last bell has settled.' },
]

function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="19" r="12.5" fill="#c65a52" />
      <circle cx="24" cy="19" r="12.5" fill="url(#logoShade)" />
      <defs>
        <radialGradient id="logoShade" cx="38%" cy="34%" r="80%">
          <stop offset="0%" stopColor="#e8a08d" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#7a1410" stopOpacity="0.25" />
        </radialGradient>
      </defs>
      <path d="M5 23.5 Q24 19.5 43 23.5" stroke="#e0231c" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M10.5 29.5 H37.5" stroke="#e0231c" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M15 23 V43 M33 23 V43" stroke="#e0231c" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  )
}

/* ---------- procedural garden-card scenes (inline SVG, authored here) ---------- */

function starField(count: number, w: number, h: number, seed: number) {
  return Array.from({ length: count }, (_, i) => {
    const x = ((i * 137.5 + seed * 61) % w)
    const y = ((i * 89.3 + seed * 37) % h)
    const r = 0.8 + ((i * 7) % 10) / 7
    return <circle key={i} cx={x} cy={y} r={r} fill="#dfe7ee" opacity={0.25 + ((i * 13) % 10) / 16} />
  })
}

function ToriiMoonScene() {
  return (
    <svg viewBox="0 0 900 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="g1sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16202a" />
          <stop offset="55%" stopColor="#0d141b" />
          <stop offset="100%" stopColor="#07090c" />
        </linearGradient>
        <radialGradient id="g1moon" cx="40%" cy="36%" r="75%">
          <stop offset="0%" stopColor="#e8a08d" />
          <stop offset="55%" stopColor="#c65a52" />
          <stop offset="100%" stopColor="#8c3530" />
        </radialGradient>
        <radialGradient id="g1halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d97a68" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#d97a68" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g1ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#131c15" />
          <stop offset="100%" stopColor="#05070a" />
        </linearGradient>
      </defs>
      <rect width="900" height="640" fill="url(#g1sky)" />
      {starField(70, 900, 330, 3)}
      <circle cx="662" cy="172" r="170" fill="url(#g1halo)" />
      <circle cx="662" cy="172" r="96" fill="url(#g1moon)" />
      <ellipse cx="628" cy="148" rx="27" ry="17" fill="#7e2f2c" opacity="0.35" />
      <ellipse cx="700" cy="206" rx="21" ry="14" fill="#7e2f2c" opacity="0.3" />
      <path d="M0 430 L190 322 L360 414 L540 330 L730 424 L900 348 L900 640 L0 640 Z" fill="#0e1720" />
      <path d="M0 492 L240 408 L470 486 L690 416 L900 488 L900 640 L0 640 Z" fill="url(#g1ground)" />
      {/* temple silhouette */}
      <g fill="#0a0e12">
        <path d="M300 470 L450 402 L600 470 L566 470 L450 420 L334 470 Z" />
        <rect x="352" y="468" width="196" height="66" />
      </g>
      <g fill="#f2b96e">
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={366 + i * 30} y="480" width="19" height="42" opacity={0.75 + (i % 3) * 0.1} />
        ))}
      </g>
      {/* torii */}
      <g stroke="#c22018" strokeLinecap="round">
        <path d="M238 292 Q450 262 662 292" strokeWidth="24" fill="none" />
        <path d="M282 338 H618" strokeWidth="16" />
        <path d="M330 288 V640 M570 288 V640" strokeWidth="27" />
        <path d="M450 312 V370" strokeWidth="15" />
      </g>
      <path d="M238 292 Q450 262 662 292" stroke="#e0231c" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.85" />
      {/* pines + maple */}
      <g fill="#101d15">
        <ellipse cx="120" cy="470" rx="130" ry="58" />
        <ellipse cx="806" cy="462" rx="140" ry="64" />
        <ellipse cx="76" cy="540" rx="120" ry="66" />
        <ellipse cx="848" cy="548" rx="126" ry="70" />
      </g>
      <g fill="#8f2118" opacity="0.9">
        <ellipse cx="176" cy="512" rx="64" ry="34" />
        <ellipse cx="738" cy="520" rx="72" ry="38" />
      </g>
      <path d="M408 640 L442 536 H470 L512 640 Z" fill="#232a2e" opacity="0.85" />
      <g fill="#e8a85c">
        <circle cx="372" cy="560" r="7" /><circle cx="548" cy="560" r="7" />
      </g>
      <rect width="900" height="640" fill="#07090c" opacity="0.12" />
    </svg>
  )
}

function LanternScene() {
  return (
    <svg viewBox="0 0 720 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="g2sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#131e28" />
          <stop offset="100%" stopColor="#07090c" />
        </linearGradient>
        <radialGradient id="g2glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f2c07a" stopOpacity="0.95" />
          <stop offset="38%" stopColor="#e8a85c" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#e8a85c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g2stone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#454c50" />
          <stop offset="55%" stopColor="#2e3438" />
          <stop offset="100%" stopColor="#1c2124" />
        </linearGradient>
      </defs>
      <rect width="720" height="520" fill="url(#g2sky)" />
      {starField(46, 720, 250, 7)}
      <path d="M0 400 L180 330 L390 392 L560 326 L720 386 L720 520 L0 520 Z" fill="#0c130e" />
      {/* maple branch overhead */}
      <path d="M-10 60 Q220 20 420 84" stroke="#1d130c" strokeWidth="13" fill="none" strokeLinecap="round" />
      <g fill="#7f2417">
        {Array.from({ length: 34 }, (_, i) => (
          <ellipse key={i} cx={8 + ((i * 53) % 430)} cy={14 + ((i * 37) % 92)} rx={10 + (i % 4) * 4} ry={6 + (i % 3) * 3} opacity={0.4 + (i % 5) * 0.09} />
        ))}
      </g>
      <circle cx="392" cy="268" r="215" fill="url(#g2glow)" />
      {/* stone lantern, close */}
      <g>
        <path d="M392 96 L500 178 H284 Z" fill="url(#g2stone)" />
        <circle cx="392" cy="88" r="17" fill="#3a4044" />
        <rect x="306" y="178" width="172" height="20" fill="#262c2f" />
        <rect x="326" y="198" width="132" height="128" fill="#1a1f22" />
        <rect x="344" y="214" width="96" height="96" fill="#ffd9a0" />
        <rect x="344" y="214" width="96" height="96" fill="url(#g2glow)" />
        <path d="M392 214 V310 M344 262 H440" stroke="#241407" strokeWidth="7" />
        <rect x="306" y="326" width="172" height="20" fill="#262c2f" />
        <rect x="372" y="346" width="40" height="104" fill="url(#g2stone)" />
        <rect x="318" y="450" width="148" height="26" rx="4" fill="#23282b" />
      </g>
      {/* second, distant lantern */}
      <g opacity="0.85">
        <circle cx="128" cy="356" r="72" fill="url(#g2glow)" />
        <path d="M128 300 L168 332 H88 Z" fill="#23282b" />
        <rect x="108" y="336" width="40" height="42" fill="#f2b96e" />
        <rect x="120" y="378" width="16" height="58" fill="#23282b" />
      </g>
      <g fill="#5d150f">
        <ellipse cx="640" cy="486" rx="92" ry="34" />
        <ellipse cx="72" cy="498" rx="104" ry="32" />
      </g>
      <g fill="#e8a0a8" opacity="0.8">
        {Array.from({ length: 18 }, (_, i) => (
          <circle key={i} cx={60 + ((i * 113) % 600)} cy={120 + ((i * 71) % 330)} r={2.4 + (i % 3)} />
        ))}
      </g>
    </svg>
  )
}

function PondScene() {
  return (
    <svg viewBox="0 0 720 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="g3sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16202a" />
          <stop offset="100%" stopColor="#0a1014" />
        </linearGradient>
        <linearGradient id="g3pond" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14202a" />
          <stop offset="100%" stopColor="#05080b" />
        </linearGradient>
        <radialGradient id="g3moon" cx="42%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#e8a08d" />
          <stop offset="60%" stopColor="#c65a52" />
          <stop offset="100%" stopColor="#8c3530" />
        </radialGradient>
      </defs>
      <rect width="720" height="286" fill="url(#g3sky)" />
      {starField(54, 720, 220, 11)}
      <circle cx="520" cy="128" r="66" fill="url(#g3moon)" />
      <path d="M0 286 L150 196 L320 268 L480 190 L720 272 L720 286 Z" fill="#0d161f" />
      {/* hall on the far shore */}
      <g fill="#090d11">
        <path d="M96 252 L196 204 L296 252 L268 252 L196 218 L124 252 Z" />
        <rect x="132" y="250" width="128" height="36" />
      </g>
      <g fill="#f2b96e">
        {Array.from({ length: 4 }, (_, i) => (
          <rect key={i} x={144 + i * 30} y="257" width="19" height="24" opacity="0.9" />
        ))}
      </g>
      <rect y="286" width="720" height="234" fill="url(#g3pond)" />
      {/* moon reflection, broken into ripples */}
      <g fill="#c65a52">
        {Array.from({ length: 15 }, (_, i) => (
          <rect
            key={i}
            x={520 - (34 - i * 1.1) + ((i * 29) % 17) - 8}
            y={302 + i * 14}
            width={68 - i * 2.2}
            height="4.5"
            rx="2.2"
            opacity={0.62 - i * 0.036}
          />
        ))}
      </g>
      <g fill="#f2b96e">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={150 + ((i * 37) % 90)} y={300 + i * 17} width={34 - i * 2} height="3.6" rx="1.8" opacity={0.5 - i * 0.045} />
        ))}
      </g>
      <g stroke="#9db4c4" fill="none" opacity="0.4">
        <ellipse cx="360" cy="408" rx="86" ry="13" />
        <ellipse cx="360" cy="408" rx="140" ry="21" opacity="0.55" />
        <ellipse cx="360" cy="408" rx="205" ry="31" opacity="0.32" />
      </g>
      {/* pine bough + maple overhang */}
      <path d="M724 40 Q560 66 470 150" stroke="#140f0a" strokeWidth="12" fill="none" strokeLinecap="round" />
      <g fill="#14231a">
        <ellipse cx="636" cy="66" rx="104" ry="38" />
        <ellipse cx="540" cy="108" rx="84" ry="32" />
      </g>
      <g fill="#8f2118">
        <ellipse cx="88" cy="70" rx="96" ry="40" />
        <ellipse cx="168" cy="116" rx="70" ry="30" opacity="0.85" />
      </g>
      <g fill="#e8a0a8" opacity="0.75">
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={70 + ((i * 97) % 580)} cy={150 + ((i * 53) % 300)} r={2.2 + (i % 3)} />
        ))}
      </g>
    </svg>
  )
}

function PreviewThumb() {
  return (
    <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pvSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16202a" />
          <stop offset="100%" stopColor="#07090c" />
        </linearGradient>
        <radialGradient id="pvMoon" cx="42%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#e8a08d" />
          <stop offset="100%" stopColor="#9c3d38" />
        </radialGradient>
      </defs>
      <rect width="320" height="190" fill="url(#pvSky)" />
      <circle cx="238" cy="58" r="34" fill="url(#pvMoon)" />
      <path d="M0 138 L84 96 L168 132 L252 100 L320 130 L320 190 L0 190 Z" fill="#0c130e" />
      <g fill="#0a0e12">
        <path d="M104 140 L160 112 L216 140 L200 140 L160 120 L120 140 Z" />
        <rect x="124" y="139" width="72" height="26" />
      </g>
      <g fill="#f2b96e">
        {Array.from({ length: 4 }, (_, i) => (
          <rect key={i} x={132 + i * 17} y="144" width="11" height="17" />
        ))}
      </g>
      <g stroke="#d4241b" strokeLinecap="round">
        <path d="M66 78 Q160 62 254 78" strokeWidth="9" fill="none" />
        <path d="M88 98 H232" strokeWidth="6" />
        <path d="M104 76 V190 M216 76 V190" strokeWidth="10" />
      </g>
    </svg>
  )
}

/* ---------- animated stat ---------- */

function Stat({ value, suffix, label }: { value: number | null; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(value === null ? '∞' : '0')

  useEffect(() => {
    if (value === null || !ref.current) return
    const el = ref.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        io.disconnect()
        if (reduced) {
          setShown(String(value).padStart(2, '0'))
          return
        }
        const start = performance.now()
        const step = (now: number) => {
          const t = Math.min(Math.max((now - start) / 1400, 0), 1)
          const eased = 1 - Math.pow(1 - t, 3)
          setShown(String(Math.round(value * eased)).padStart(2, '0'))
          if (t < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value])

  return (
    <div className="stat" ref={ref} data-reveal>
      <div className="stat-value">
        {shown}
        {suffix && <span className="stat-suffix">{suffix}</span>}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

/* ---------- app ---------- */

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('hero')
  const [webglFailed, setWebglFailed] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    scrollState.reduced = reducedQuery.matches
    const onReduced = () => {
      scrollState.reduced = reducedQuery.matches
    }
    reducedQuery.addEventListener('change', onReduced)

    let dispose: (() => void) | null = null
    let cancelled = false
    if (canvasRef.current) {
      const canvas = canvasRef.current
      // three.js loads as its own chunk so first paint is type, not WebGL.
      import('./scene')
        .then(({ initScene }) => {
          if (cancelled) return
          dispose = initScene(canvas)
          if (!dispose) setWebglFailed(true)
        })
        .catch(() => {
          if (!cancelled) setWebglFailed(true)
        })
    }

    let raf = 0
    let ticking = false
    const update = () => {
      ticking = false
      const max = document.documentElement.scrollHeight - window.innerHeight
      scrollState.progress = max > 0 ? window.scrollY / max : 0
      setScrolled((prev) => {
        const next = window.scrollY > 48
        return prev === next ? prev : next
      })
      const hero = heroRef.current
      if (hero) {
        const range = hero.offsetHeight - window.innerHeight
        const p = range > 0 ? Math.min(Math.max(window.scrollY / range, 0), 1) : 0
        hero.style.setProperty('--hero', p.toFixed(4))
      }
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        raf = requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    const onPointer = (e: PointerEvent) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    // reveal on scroll
    const revealIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            revealIO.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -4% 0px' },
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => revealIO.observe(el))

    // active section tracking
    const sectionIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-42% 0px -52% 0px' },
    )
    TICKS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) sectionIO.observe(el)
    })

    return () => {
      reducedQuery.removeEventListener('change', onReduced)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onPointer)
      cancelAnimationFrame(raf)
      revealIO.disconnect()
      sectionIO.disconnect()
      cancelled = true
      dispose?.()
    }
  }, [])

  /* custom cursor: ring + dot, fine pointers only */
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || reduced.matches || !cursorRef.current) return
    const el = cursorRef.current
    document.documentElement.classList.add('has-cursor')
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let tx = x
    let ty = y
    let raf = 0
    const move = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      el.classList.add('visible')
    }
    const over = (e: PointerEvent) => {
      const target = e.target as HTMLElement
      el.classList.toggle('expanded', Boolean(target.closest('a, button, [data-hover]')))
    }
    const loop = () => {
      raf = requestAnimationFrame(loop)
      x += (tx - x) * 0.2
      y += (ty - y) * 0.2
      el.style.transform = `translate(${x}px, ${y}px)`
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerover', over, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const goTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({
      behavior: scrollState.reduced ? 'auto' : 'smooth',
      block: 'start',
    })
    history.replaceState(null, '', `#${id}`)
  }

  return (
    <>
      <a className="skip-link" href="#sanmon" onClick={goTo('sanmon')}>
        Skip to content
      </a>

      <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
      {webglFailed && <div className="scene-fallback" aria-hidden="true" />}
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <div ref={cursorRef} className="cursor" aria-hidden="true">
        <span className="cursor-ring" />
        <span className="cursor-dot" />
      </div>

      <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
        <a className="brand" href="#hero" onClick={goTo('hero')} aria-label="Kage, back to the top">
          <LogoMark />
          <span className="brand-text">
            <span className="brand-name" translate="no">KAGE</span>
            <span className="brand-sub">Night Temple Walk</span>
          </span>
        </a>
        <nav className="site-nav" aria-label="Chapters">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={goTo(item.href.slice(1))}
              className={active === item.href.slice(1) ? 'active' : undefined}
              aria-current={active === item.href.slice(1) ? 'true' : undefined}
            >
              <span className="nav-roll">
                <span className="nav-roll-inner">
                  <span>{item.label}</span>
                  <span className="nav-kanji" lang="ja" aria-hidden="true">{item.kanji}</span>
                </span>
              </span>
            </a>
          ))}
        </nav>
        <button
          className="menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X size={22} aria-hidden="true" /> : <List size={22} aria-hidden="true" />}
        </button>
      </header>

      <div id="mobile-menu" className={`mobile-menu${menuOpen ? ' open' : ''}`} aria-hidden={!menuOpen}>
        <nav aria-label="Chapters, mobile">
          {NAV.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              onClick={goTo(item.href.slice(1))}
              tabIndex={menuOpen ? 0 : -1}
              style={{ transitionDelay: menuOpen ? `${80 + i * 60}ms` : '0ms' }}
            >
              <span>{item.label}</span>
              <span className="mobile-kanji" lang="ja" aria-hidden="true">{item.kanji}</span>
            </a>
          ))}
        </nav>
        <p className="mobile-menu-note">Five chapters · ninety-two minutes · one quiet mind</p>
      </div>

      <button
        type="button"
        className="motion-toggle"
        aria-pressed={paused}
        aria-label={paused ? 'Resume ambient motion' : 'Pause ambient motion'}
        onClick={() => {
          setPaused((v) => {
            scrollState.paused = !v
            return !v
          })
        }}
      >
        {paused ? <Play size={13} weight="fill" aria-hidden="true" /> : <Pause size={13} weight="fill" aria-hidden="true" />}
        <span>{paused ? 'Resume' : 'Pause'}</span>
      </button>

      <nav className="chapter-ticks" aria-label="Page chapters">
        {TICKS.map((tick) => (
          <button
            key={tick.id}
            type="button"
            className={`tick${active === tick.id ? ' active' : ''}`}
            aria-label={`Go to ${tick.label}`}
            aria-current={active === tick.id ? 'true' : undefined}
            onClick={goTo(tick.id)}
          >
            <span aria-hidden="true" />
          </button>
        ))}
      </nav>

      <main>
        {/* ---------- hero: pinned 200vh scroll scene ---------- */}
        <section id="hero" className="hero" ref={heroRef} aria-label="Chapter 00, The Hidden Gate">
          <div className="hero-pin">
            <div className="hero-scrim" aria-hidden="true" />
            <div className="hero-copy">
              <p className="eyebrow hero-enter" style={{ animationDelay: '0.1s' }}>
                <span className="eyebrow-dot" aria-hidden="true" />
                Chapter 00 — The Hidden Gate
              </p>
              <h1 className="hero-title">
                <span className="hero-line" style={{ animationDelay: '0.22s' }}>When the mountain</span>
                <span className="hero-line" style={{ animationDelay: '0.34s' }}>goes quiet, the gate</span>
                <span className="hero-line" style={{ animationDelay: '0.46s' }}>begins to <em>glow.</em></span>
              </h1>
              <p className="hero-sub hero-enter" style={{ animationDelay: '0.62s' }}>
                Kage is a ninety-two minute walk through a temple after dark. Five chapters,
                one vermilion gate, and a moon the colour of old embers.
              </p>
              <a className="scroll-cue hero-enter" style={{ animationDelay: '0.8s' }} href="#sanmon" onClick={goTo('sanmon')}>
                <span>Scroll to enter</span>
                <ArrowDown size={15} aria-hidden="true" className="scroll-cue-arrow" />
              </a>
            </div>

            <p className="vertical-kanji hero-kanji" lang="ja" aria-hidden="true">影の門</p>

            <a
              className="hero-preview"
              href="#sanmon"
              onClick={goTo('sanmon')}
              aria-label="Preview the night walk, go to Chapter 01, Sanmon"
            >
              <span className="hero-preview-frame">
                <PreviewThumb />
                <span className="hero-preview-play" aria-hidden="true">
                  <Play size={16} weight="fill" aria-hidden="true" />
                </span>
              </span>
              <span className="hero-preview-caption">The night walk · 92 minutes · five chapters</span>
            </a>

            <div className="hero-wordmark" aria-hidden="true" translate="no">KAGE</div>
          </div>
        </section>

        {/* ---------- four-column hairline strip ---------- */}
        <section className="strip" aria-label="What the walk holds">
          {[
            ['Thresholds', 'Gates that ask you to slow down before they let you through.'],
            ['Still Gardens', 'Ponds, pines and gravel raked into quiet, patient lines.'],
            ['Sacred Craft', 'Joinery, paper and stone, kept by hand for four centuries.'],
            ['Night Rituals', 'Bells, lanterns and footsteps, timed to the dark itself.'],
          ].map(([title, line], i) => (
            <div className="strip-cell" key={title} data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
              <h2 className="strip-title">{title}</h2>
              <p>{line}</p>
            </div>
          ))}
        </section>

        {/* ---------- 01 Sanmon ---------- */}
        <section id="sanmon" className="section sanmon" aria-labelledby="sanmon-title">
          <div className="section-scrim" aria-hidden="true" />
          <p className="vertical-kanji section-kanji" lang="ja" aria-hidden="true">三門</p>
          <div className="section-inner">
            <p className="eyebrow" data-reveal>
              <span className="eyebrow-dot" aria-hidden="true" />
              Chapter 01 · Sanmon
            </p>
            <h2 id="sanmon-title" className="section-title" data-reveal>
              Charred cypress. Worn stone.<br />A gate left open to the night.
            </h2>
            <div className="prose" data-reveal>
              <p>
                The great gate has stood on this ridge since 1611, its timbers darkened by
                centuries of mountain weather. By day it frames the valley. By night it frames
                something smaller: a single lit hall, and the path your feet already know.
              </p>
              <p>
                There is no ticket desk here, no queue. You arrive when the light goes, you
                bow without thinking about it, and the garden takes it from there.
              </p>
            </div>
            <a className="pill pill-outline" href="#gardens" onClick={goTo('gardens')} data-reveal>
              Walk the gardens
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <div className="stats">
              <Stat value={5} suffix="" label="Chapters of the walk" />
              <Stat value={92} suffix="" label="Minutes, gate to hall" />
              <Stat value={1611} suffix="" label="Year the hall was raised" />
              <Stat value={null} suffix="" label="Stillness, unmeasured" />
            </div>
          </div>
        </section>

        {/* ---------- 02 Still Gardens ---------- */}
        <section id="gardens" className="section gardens" aria-labelledby="gardens-title">
          <div className="section-scrim soft" aria-hidden="true" />
          <p className="vertical-kanji section-kanji" lang="ja" aria-hidden="true">静庭</p>
          <div className="section-inner wide">
            <p className="eyebrow" data-reveal>
              <span className="eyebrow-dot" aria-hidden="true" />
              Chapter 02 · Still Gardens
            </p>
            <h2 id="gardens-title" className="section-title" data-reveal>
              Three gardens,<br />kept by the dark.
            </h2>

            <div className="garden-grid">
              <a className="garden-card large" href="#craft" onClick={goTo('craft')} data-reveal
                aria-label="The Approach, garden one. Continue to Sacred Craft">
                <span className="garden-media"><ToriiMoonScene /></span>
                <span className="garden-card-title">The Approach</span>
                <span className="garden-card-kanji" lang="ja" aria-hidden="true">参道</span>
                <span className="garden-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
              </a>
              <div className="garden-caption caption-large" data-reveal>
                <span className="garden-index">01</span>
                <p>Vermilion against slate sky, the moon caught between the beams. The walk begins before the first step.</p>
              </div>

              <a className="garden-card small top" href="#craft" onClick={goTo('craft')} data-reveal
                aria-label="Lanterns, garden two. Continue to Sacred Craft">
                <span className="garden-media"><LanternScene /></span>
                <span className="garden-card-title">Lanterns</span>
                <span className="garden-card-kanji" lang="ja" aria-hidden="true">灯籠</span>
                <span className="garden-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
              </a>
              <div className="garden-caption caption-top" data-reveal>
                <span className="garden-index">02</span>
                <p>Stone lanterns, lit by hand at dusk, each one a small held breath of amber.</p>
              </div>

              <a className="garden-card small bottom" href="#afterlight" onClick={goTo('afterlight')} data-reveal
                aria-label="Moonwater, garden three. Continue to Afterlight">
                <span className="garden-media"><PondScene /></span>
                <span className="garden-card-title">Moonwater</span>
                <span className="garden-card-kanji" lang="ja" aria-hidden="true">月水</span>
                <span className="garden-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
              </a>
              <div className="garden-caption caption-bottom" data-reveal>
                <span className="garden-index">03</span>
                <p>The pond keeps a second moon, broken gently by falling petals.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- 03 Sacred Craft ---------- */}
        <section id="craft" className="section craft" aria-labelledby="craft-title">
          <div className="section-scrim soft" aria-hidden="true" />
          <p className="vertical-kanji section-kanji" lang="ja" aria-hidden="true">匠</p>
          <div className="section-inner wide">
            <p className="eyebrow" data-reveal>
              <span className="eyebrow-dot" aria-hidden="true" />
              Chapter 03 · Sacred Craft
            </p>
            <h2 id="craft-title" className="section-title" data-reveal>
              Five chapters. Ninety-two minutes.<br />One quiet mind.
            </h2>
            <p className="prose single" data-reveal>
              Each chapter is tended by the people who keep this place: carpenters, gardeners,
              bell-ringers. Nothing here is hurried, and nothing is performed for you. It simply
              happens, the way it has for four hundred years.
            </p>

            <div className="chapter-grid">
              {CHAPTERS.map((chapter, i) => (
                <article
                  className={`chapter-card${i < 2 ? ' wide' : ''}`}
                  key={chapter.n}
                  data-reveal
                  style={{ transitionDelay: `${i * 80}ms` }}
                  data-hover
                >
                  <span className="chapter-number" aria-hidden="true">{chapter.n}</span>
                  <span className="chapter-duration">{chapter.mins} min</span>
                  <h3 className="chapter-title">
                    {chapter.title}
                    <span className="chapter-kanji" lang="ja" aria-hidden="true">{chapter.kanji}</span>
                  </h3>
                  <p>{chapter.line}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- 04 Afterlight ---------- */}
        <section id="afterlight" className="section afterlight" aria-labelledby="afterlight-title">
          <div className="section-scrim" aria-hidden="true" />
          <p className="afterlight-giant" aria-hidden="true" translate="no">AFTERLIGHT</p>
          <div className="section-inner">
            <p className="eyebrow" data-reveal>
              <span className="eyebrow-dot" aria-hidden="true" />
              Chapter 04 · Afterlight
            </p>
            <h2 id="afterlight-title" className="afterlight-title" data-reveal>
              Stay until<br />the dark<br />turns <em>kind.</em>
            </h2>
            <p className="prose single" data-reveal>
              The last chapter is the walk back down, slower than the way up. The lanterns are
              behind you now. The gate is ahead. Somewhere between them, the night stops being
              something you look at and becomes something you carry.
            </p>
            <a className="pill pill-filled" href="#sanmon" onClick={goTo('sanmon')} data-reveal>
              Begin the walk
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      {/* ---------- footer colophon ---------- */}
      <footer id="colophon" className="site-footer">
        <div className="footer-scrim" aria-hidden="true" />
        <div className="footer-inner">
          <div className="footer-brand" data-reveal>
            <a className="brand" href="#hero" onClick={goTo('hero')} aria-label="Kage, back to the top">
              <LogoMark />
              <span className="brand-text">
                <span className="brand-name" translate="no">KAGE</span>
                <span className="brand-sub">Night Temple Walk</span>
              </span>
            </a>
            <p>
              A fictional temple, a real feeling. Kage is an original landing page built with a
              procedural three.js scene: every roof, lantern and falling maple leaf is drawn in
              code, and every word was written for this page.
            </p>
          </div>

          <nav className="footer-col" aria-label="Chapters, footer" data-reveal>
            <h2>Chapters</h2>
            <a href="#hero" onClick={goTo('hero')}>The Hidden Gate</a>
            <a href="#sanmon" onClick={goTo('sanmon')}>Sanmon</a>
            <a href="#gardens" onClick={goTo('gardens')}>Still Gardens</a>
            <a href="#craft" onClick={goTo('craft')}>Sacred Craft</a>
            <a href="#afterlight" onClick={goTo('afterlight')}>Afterlight</a>
          </nav>

          <nav className="footer-col" aria-label="Practice" data-reveal>
            <h2>Practice</h2>
            <a href="#sanmon" onClick={goTo('sanmon')}>Arriving quietly</a>
            <a href="#gardens" onClick={goTo('gardens')}>Garden etiquette</a>
            <a href="#craft" onClick={goTo('craft')}>The five chapters</a>
            <a href="#afterlight" onClick={goTo('afterlight')}>Walking back down</a>
          </nav>

          <nav className="footer-col" aria-label="Elsewhere" data-reveal>
            <h2>Elsewhere</h2>
            <a href="https://github.com/iamkorvynn/kage-landing-page" target="_blank" rel="noreferrer">
              Source on GitHub <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <a href="https://threeui.com/landing-pages/kage-landing-page" target="_blank" rel="noreferrer">
              Inspiration: ThreeUI <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <a href="#hero" onClick={goTo('hero')}>Back to the gate</a>
          </nav>
        </div>

        <div className="footer-bar">
          <span>© 2026 Kage. An original study, made with three.js.</span>
          <span className="footer-jp" lang="ja">静けさは、見えないものを見せる。</span>
          <span>Onest · Noto Serif JP · Phosphor</span>
        </div>
      </footer>
    </>
  )
}
