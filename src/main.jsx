import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
  Plus,
  Minus,
  MapPin,
  Check,
} from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-ext-400.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/cormorant-garamond/latin-ext-400-italic.css'
import { copy, email, phone, instagram, michelin, map, slides, gift } from './content'
import { Booking } from './Booking'
import { Sculpture } from './Sculpture'
import './styles.css'

function Brand() {
  return (
    <a className="brand" href="#home">
      <img src="/goat.svg" width="46" height="52" alt="" />
      Baltā Kaza
    </a>
  )
}

function Header({ lang, setLang, t, open }) {
  const [sticky, setSticky] = useState(false)
  const [panel, setPanel] = useState(null)
  const header = useRef(null)
  const langBtn = useRef(null),
    menuBtn = useRef(null)
  useEffect(() => {
    function scroll() {
      setSticky(scrollY > 50)
    }
    function dismiss(e) {
      if (!header.current.contains(e.target)) setPanel(null)
    }
    scroll()
    window.addEventListener('scroll', scroll)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      window.removeEventListener('scroll', scroll)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])
  const trigger = (which) => {
    setPanel(null)
    open(which)
  }
  function links() {
    return (
      <>
        <a href="#story" onClick={() => setPanel(null)}>
          {t.story}
        </a>
        <a href="#menu" onClick={() => setPanel(null)}>
          {t.menu}
        </a>
        <button onClick={() => trigger('gift')}>{t.gifts}</button>
        <a href="#visit" onClick={() => setPanel(null)}>
          {t.visit}
        </a>
      </>
    )
  }
  return (
    <header
      ref={header}
      className={sticky || panel === 'nav' ? 'solid' : ''}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && panel) {
          ;(panel === 'nav' ? menuBtn : langBtn).current.focus()
          setPanel(null)
        }
      }}
    >
      <div className="head-inner">
        <div onClick={() => setPanel(null)}>
          <Brand />
        </div>
        <nav className="desktop" aria-label={t.nav}>
          {links()}
        </nav>
        <div className="actions">
          <div className="language">
            <button
              ref={langBtn}
              aria-label={t.lang + ' ' + lang.toUpperCase()}
              aria-expanded={panel === 'lang'}
              onClick={() => setPanel(panel === 'lang' ? null : 'lang')}
            >
              {lang.toUpperCase()}
              <ChevronDown size={14} />
            </button>
            {panel === 'lang' && (
              <div className="options">
                {['en', 'lv'].map((code) => (
                  <button
                    key={code}
                    lang={code}
                    onClick={() => {
                      setLang(code)
                      setPanel(null)
                      langBtn.current.focus()
                    }}
                  >
                    {code === 'en' ? 'English' : 'Latviešu'}
                    {lang === code && <Check size={16} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="button outline" onClick={() => trigger('book')}>
            {t.reserve}
            <ArrowUpRight size={17} />
          </button>
          <button
            className="mobile-toggle"
            aria-label={panel === 'nav' ? t.close : t.nav}
            ref={menuBtn}
            aria-expanded={panel === 'nav'}
            onClick={() => setPanel(panel === 'nav' ? null : 'nav')}
          >
            {panel === 'nav' ? <X /> : <Menu size={27} />}
          </button>
        </div>
      </div>
      {panel === 'nav' && (
        <nav className="mobile-nav" aria-label={t.nav}>
          {links()}
          <button onClick={() => trigger('book')}>{t.reserve} ↗</button>
        </nav>
      )}
    </header>
  )
}

function Laurel() {
  return (
    <svg viewBox="0 0 29 60" width="29" height="60" aria-hidden="true" fill="currentColor">
      <path d="M25 57C4 48 -2 23 17 6" fill="none" stroke="currentColor" strokeWidth=".8" />
      {[
        [14, 9, 38],
        [9, 16, 6],
        [6, 25, -20],
        [7, 34, -39],
        [11, 43, -57],
        [18, 51, -72],
        [10, 15, 74],
        [7, 23, 56],
        [8, 32, 42],
        [11, 40, 22],
        [16, 47, 3],
        [23, 54, -16],
      ].map(([x, y, a], i) => (
        <path
          key={i}
          transform={'translate(' + x + ' ' + y + ') rotate(' + a + ')'}
          d="M0 0Q-3 -5 0 -11Q3 -5 0 0"
        />
      ))}
    </svg>
  )
}

function Hero({ t, book }) {
  const [index, setIndex] = useState(0)
  const touch = useRef(null)
  const move = (d) => setIndex((i) => (i + slides.length + d) % slides.length)
  function swipe(e) {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.clientX
    const dy = e.changedTouches[0].clientY - touch.current.clientY
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) move(dx < 0 ? 1 : -1)
    touch.current = null
  }
  return (
    <section
      className="hero"
      id="home"
      aria-label={t.imageLabel}
      onTouchStart={(e) => (touch.current = e.touches.length === 1 ? e.touches[0] : null)}
      onTouchEnd={swipe}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') move(1)
        if (e.key === 'ArrowLeft') move(-1)
      }}
    >
      <div className="scenery" aria-hidden="true">
        {slides.map((slide, i) => (
          <picture className={index === i ? 'active' : ''} key={slide}>
            <source media="(max-width:700px)" srcSet={'/images/' + slide + '-small.webp'} />
            <img alt="" fetchPriority={i === 0 ? 'high' : 'low'} src={'/images/' + slide + '.webp'} />
          </picture>
        ))}
      </div>
      <div className="intro">
        <div className="eyebrow">
          <MapPin size={16} />
          {t.place}
        </div>
        <h1>
          Baltā <i>Kaza</i>
        </h1>
        <p>{t.intro}</p>
        <div className="ctas">
          <button className="button" onClick={book}>
            {t.reserve}
            <ArrowUpRight size={19} />
          </button>
          <a className="text-link" href="#menu">
            {t.explore}
            <ArrowDown size={17} />
          </a>
        </div>
      </div>
      <div className="hero-bottom">
        <div className="pager">
          <button
            className="circle"
            aria-label={t.prev}
            onClick={(e) => {
              e.currentTarget.focus({ preventScroll: true })
              move(-1)
            }}
          >
            <ArrowLeft />
          </button>
          <button
            className="circle"
            aria-label={t.next}
            onClick={(e) => {
              e.currentTarget.focus({ preventScroll: true })
              move(1)
            }}
          >
            <ArrowRight />
          </button>
          <span className="count" aria-live="polite">
            0{index + 1}
            <span className="track">
              <span style={{ transform: 'translateX(' + index * 100 + '%)' }} />
            </span>
            <span>03</span>
            <span className="sr">{t.photos[index]}</span>
          </span>
        </div>
        <a className="scroll" href="#story">
          {t.scroll}
          <span />
        </a>
        <a className="award" href={michelin} rel="noreferrer" target="_blank">
          <Laurel />
          <span>
            MICHELIN Guide<small>Bib Gourmand 2027</small>
          </span>
          <Laurel />
        </a>
      </div>
    </section>
  )
}

function MenuSection({ t, book }) {
  const [active, setActive] = useState(0)
  return (
    <section id="menu" className="split menu">
      <div className="article reveal">
        <div className="eyebrow">{t.table}</div>
        <h2>{t.season}</h2>
        <div className="courses">
          {t.courses.map((course, i) => (
            <div key={i}>
              <h3>
                <button
                  aria-expanded={active === i}
                  aria-controls={'course' + i}
                  onClick={() => setActive(active === i ? null : i)}
                >
                  {course}
                  {active === i ? <Minus /> : <Plus />}
                </button>
              </h3>
              <ul id={'course' + i} hidden={active !== i}>
                {t.dishes[i].map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="note">{t.note}</p>
        <button className="text-link" onClick={book}>
          {t.reserve}
          <ArrowUpRight size={17} />
        </button>
      </div>
      <div className="food reveal">
        {['bread', 'beef-small', 'dessert-small'].map((name, i) => (
          <img
            key={name}
            loading="lazy"
            alt=""
            className={(active ?? 0) === i ? 'active' : ''}
            src={'/images/' + name + '.webp'}
          />
        ))}
      </div>
    </section>
  )
}

function Visit({ t, book }) {
  return (
    <>
      <section className="visit" id="visit">
        <div className="reveal">
          <div className="eyebrow">Skārņu iela 4</div>
          <h2>{t.visit}</h2>
          <dl>
            <dt>{t.address}</dt>
            <dd>
              Skārņu iela 4, Rīga, LV-1050
              <br />
              <a href={map} target="_blank" rel="noreferrer">
                {t.directions} ↗
              </a>
            </dd>
            <dt>{t.hours}</dt>
            <dd>{t.daily} · 10:00 – 00:00</dd>
            <dt>{t.contact}</dt>
            <dd>
              <a href="tel:+37123331442">{phone}</a>
              <br />
              <a href={'mailto:' + email}>{email}</a>
            </dd>
          </dl>
          <button className="button" onClick={book}>
            {t.reserve}
            <ArrowUpRight size={18} />
          </button>
        </div>
      </section>
      <footer>
        <div>
          <Brand />
          <a href={instagram} target="_blank" rel="noreferrer">
            Instagram <ArrowUpRight size={16} />
          </a>
          <a href="#home" className="circle" aria-label={t.back}>
            <ArrowUp size={20} />
          </a>
        </div>
        <div>
          <span>© Baltā Kaza</span>
          <span>{t.demo}</span>
          <strong>CRAFTED BY RVNGZD ©</strong>
        </div>
      </footer>
    </>
  )
}

function Modal({ type, t, close }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-heading"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-inner">
        <button className="close" aria-label={t.close} onClick={close}>
          <X />
        </button>
        {type === 'book' ? (
          <Booking t={t} />
        ) : (
          <>
            <div className="eyebrow">{t.gifts}</div>
            <h2 id="modal-heading">{t.give}</h2>
            <p>{t.giftText}</p>
            <a className="button dark" href={gift} rel="noreferrer" target="_blank">
              {t.giftLink}
              <ArrowUpRight size={17} />
            </a>
          </>
        )}
      </div>
    </dialog>
  )
}

function App() {
  const [lang, setLang] = useState(() => {
    const requested = new URLSearchParams(location.search).get('lang')
    if (requested === 'lv' || requested === 'en') return requested
    try {
      return localStorage.getItem('bk-lang') === 'lv' ? 'lv' : 'en'
    } catch {
      return 'en'
    }
  })
  const [modal, open] = useState(null)
  const t = copy[lang]
  const book = () => open('book')
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = 'Baltā Kaza — ' + t.title
    const url = new URL(location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang)
      history.replaceState(null, '', url)
    }
    try {
      localStorage.setItem('bk-lang', lang)
    } catch {
      /* Language remains available for this visit. */
    }
  }, [lang, t])
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('seen')
            observer.unobserve(entry.target)
          }
        }),
      { threshold: 0.08 },
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <a className="sr skip" href="#home">
        {t.skip}
      </a>
      <Header {...{ lang, setLang, t, open }} />
      <main>
        <Hero t={t} book={book} />
        <section id="story" className="split story">
          <Sculpture t={t} />
          <div className="article reveal">
            <div className="eyebrow">{t.story}</div>
            <h2>{t.name}</h2>
            <p>{t.about}</p>
            <p>{t.about2}</p>
            <a href="#menu" className="text-link">
              {t.explore}
              <ArrowDown size={17} />
            </a>
          </div>
        </section>
        <MenuSection t={t} book={book} />
        <Visit t={t} book={book} />
      </main>
      {modal && <Modal type={modal} t={t} close={() => open(null)} />}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
