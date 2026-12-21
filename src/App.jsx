import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  motion, MotionConfig, AnimatePresence, useScroll, useTransform, useSpring, useInView,
} from 'framer-motion'

/* ------------------------------------------------------------------ */
/* Event facts: every value here comes from the final poster / DRF.    */
/* ------------------------------------------------------------------ */
const EVENT = {
  start: new Date('2027-01-16T19:00:00+05:00'),
  end: new Date('2027-01-17T06:00:00+05:00'),
  deadline: 'Fri, 15 Jan',
  venue: 'Bahria Grand Jamia Mosque, Lahore',
  phone: '0309 4923 923',
  phoneIntl: '923094923923',
  maps: 'https://maps.app.goo.gl/GFau4GuQ6HK2KCLX8',
  wa: 'https://wa.me/923094923923?text=' + encodeURIComponent("Assalamu alaikum! I have a question about Lockup Masjid '27."),
  full: 1400,
  early: 900,
}

const ease = [0.22, 1, 0.36, 1]
const rise = {
  hidden: { opacity: 0, y: 40 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease, delay: i * 0.08 } }),
}

/* Low-power detection: slow networks / data saver get the light version */
function useLite() {
  const [lite, setLite] = useState(false)
  useEffect(() => {
    const c = navigator.connection
    const slow = c && (c.saveData || /2g/.test(c.effectiveType || ''))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setLite(Boolean(slow || reduce))
  }, [])
  return lite
}

/* Image with tiny preview first, full size when it scrolls near */
function Pic({ name, alt, className = '', eager = false, hd = false }) {
  return (
    <img
      className={`pic ${className}`}
      src={`img/${name}-sm.webp`}
      srcSet={`img/${name}-sm.webp 640w, img/${name}.webp ${hd ? 2400 : 1600}w`}
      sizes={hd ? '(max-width: 900px) 100vw, 900px' : '(max-width: 700px) 100vw, 50vw'}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

/* ------------------------------------------------------------------ */
function Tape({ children, dark = false, speed = 40, className = '' }) {
  const items = Array.from({ length: 6 })
  return (
    <div className={`tape ${dark ? 'tape--dark' : ''} ${className}`} aria-hidden="true">
      <div className="tape__track" style={{ animationDuration: `${speed}s` }}>
        {items.map((_, i) => (
          <span key={i} className="tape__run">{children}</span>
        ))}
      </div>
    </div>
  )
}

function Hazard({ className = '', style }) {
  return <div className={`hazard ${className}`} style={style} aria-hidden="true" />
}

/* ------------------------------------------------------------------ */
function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const links = [['#traps', 'The traps'], ['#speakers', 'Speakers'], ['#night', 'The night'], ['#last-time', 'Last time'], ['#faq', 'The deets']]
  return (
    <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
      <a href="#top" className="nav__brand" aria-label="Lockup Masjid home">
        <img src="img/yc-logo.png" alt="Youth Club" width="34" height="36" />
        <span>LOCKUP <b>MASJID</b> <i>'27</i></span>
      </a>
      <nav className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Sections">
        {links.map(([h, t]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
      </nav>
      <a href="#register" className="btn btn--red nav__cta">Lock in · PKR {EVENT.early}</a>
      <button className="nav__burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
    </header>
  )
}

/* ------------------------------------------------------------------ */
function Countdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const diff = Math.max(0, EVENT.start - now)
  const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60
  const cells = [[d, 'days'], [h, 'hrs'], [m, 'min'], [s, 'sec']]
  return (
    <div className="count" role="timer" aria-label="Time until doors open">
      {cells.map(([v, l]) => (
        <div key={l} className="count__cell">
          <b>{String(v).padStart(2, '0')}</b><span>{l}</span>
        </div>
      ))}
    </div>
  )
}

const NOTIFS = [
  { app: 'Screen Time', text: "You've been on your phone 6h 12m today.", t: 'now' },
  { app: 'Reels', text: 'One more? You said that 40 minutes ago.', t: '2m' },
  { app: 'Fajr', text: 'Snoozed. Again.', t: '4h' },
  { app: 'You', text: '"Last time, I promise."', t: '1d' },
]

function Phone() {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= NOTIFS.length) return
    const t = setTimeout(() => setN(n + 1), n === 0 ? 1200 : 1100)
    return () => clearTimeout(t)
  }, [n])
  return (
    <motion.div
      className="phone"
      initial={{ opacity: 0, y: 60, rotate: 6 }}
      animate={{ opacity: 1, y: 0, rotate: 4 }}
      transition={{ duration: 1.1, ease, delay: 0.5 }}
    >
      <div className="phone__notch" />
      <div className="phone__time">3:47</div>
      <div className="phone__date">Sunday · way past bedtime</div>
      <div className="phone__stack">
        <AnimatePresence>
          {NOTIFS.slice(0, n).map((x) => (
            <motion.div
              key={x.app}
              className="notif"
              layout
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease }}
            >
              <div className="notif__top"><b>{x.app}</b><span>{x.t}</span></div>
              <p>{x.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="phone__chain" aria-hidden="true">
        <Hazard />
      </div>
      <div className="phone__lock">🔒</div>
    </motion.div>
  )
}

function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 160])
  const tapeRot = useTransform(scrollYProgress, [0, 1], [-11, -4])
  const letters = 'LOCKUP'.split('')
  return (
    <section id="top" className="hero grid-paper" ref={ref}>
      <div className="hero__inner">
        <div className="hero__copy">
          <motion.div className="eyebrow" variants={rise} initial="hidden" animate="show">
            <span className="dot" /> Youth Club presents · Mega event · For boys 14–24
          </motion.div>

          <h1 className="hero__title" aria-label="Lockup Masjid">
            <motion.span className="hero__lockup" style={{ y }}>
              {letters.map((l, i) => (
                <motion.span
                  key={i}
                  initial={{ y: '110%', rotate: 8 }}
                  animate={{ y: '0%', rotate: 0 }}
                  transition={{ duration: 0.9, ease, delay: 0.1 + i * 0.06 }}
                >{l}</motion.span>
              ))}
            </motion.span>
            <motion.span
              className="hero__masjid"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.6 }}
            >MASJID</motion.span>
            <motion.div className="hero__tapewrap" style={{ rotate: tapeRot }}
            initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }}
            transition={{ duration: 1.1, ease, delay: 0.9 }}>
            <Hazard className="hazard--hero" />
          </motion.div>
          </h1>



          <motion.div className="stamp" initial={{ scale: 1.6, opacity: 0, rotate: -14 }}
            animate={{ scale: 1, opacity: 1, rotate: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 1.3 }}>
            <small>Theme this time:</small> ENSLAVED!
          </motion.div>

          <motion.p className="hero__lede" variants={rise} initial="hidden" animate="show" custom={6}>
            You think you're free. <s>You're just on autopilot.</s>
            <span>The scroll. The cravings. The "last time, I promise." One night in the masjid to find out what's really running your life, and how to take it back.</span>
          </motion.p>

          <motion.div className="hero__ctas" variants={rise} initial="hidden" animate="show" custom={7}>
            <a href="#register" className="btn btn--red btn--lg">Lock in your spot <span className="arr">→</span></a>
            <a href="#vibe" className="btn btn--ghost btn--lg">Take the vibe check</a>
          </motion.div>

          <motion.ul className="facts" variants={rise} initial="hidden" animate="show" custom={8}>
            <li><b>Sat 16 Jan · 7:00 PM</b><span>to Sun 17 Jan · 6:00 AM</span></li>
            <li className="facts__map"><a href={EVENT.maps} target="_blank" rel="noopener"><svg className="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg><div><b>Bahria Grand Jamia Mosque</b><span>Lahore · Get directions ↗</span></div></a></li>
            <li><b>Boys · Ages 14–24</b><span>Dinner &amp; refreshments included</span></li>
          </motion.ul>
        </div>

        <div className="hero__side">
          <Phone />
          <motion.div className="hero__count" variants={rise} initial="hidden" animate="show" custom={9}>
            <span className="label">Doors open in</span>
            <Countdown />
          </motion.div>
        </div>
      </div>
      <div className="scrollcue" aria-hidden="true"><span /></div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const CHAINS = [
  'I open my phone and forget why',
  'I scroll till 3am then regret it',
  'I keep doing the thing I promised I\'d quit',
  'I\'d rather fit in than say no',
  'I\'m in a "talking stage" I know isn\'t halal',
  'I\'ve seen stuff online I wish I could unsee',
  'My salah depends on my mood',
  'I feel guilty, make tawbah, then do it again',
]
const VERDICTS = [
  'Tap the ones that are a little too real.',
  'Okay, one. Everyone\'s got one.',
  'Two links. Still light. Still worth a look.',
  'Three. The chain is starting to feel normal.',
  'Four. You need this night.',
  'Five. Bro. Register. Seriously.',
  'Six. Nobody\'s judging. That\'s why we\'re doing this.',
  'Seven. You\'re carrying a lot. Come put it down.',
  'All eight. Honestly, respect for admitting it. See you on the 16th.',
]

function VibeCheck() {
  const [on, setOn] = useState(() => new Set())
  const n = on.size
  const toggle = (i) => setOn((s) => { const x = new Set(s); x.has(i) ? x.delete(i) : x.add(i); return x })
  return (
    <section id="vibe" className="vibe grid-paper">
      <div className="wrap vibe__grid">
        <motion.div className="vibe__head" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
          <span className="kicker">01 · Vibe check</span>
          <h2>How many chains <em>you</em> got?</h2>
          <p>Tap everything that's lowkey you. No one's watching. Allah is, though.</p>
          <div className={`meter ${n >= 4 ? 'meter--hot' : ''}`} aria-live="polite">
            <motion.b key={n} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}>{n}</motion.b>
            <div>
              <div className="meter__links" aria-hidden="true">
                {CHAINS.map((_, i) => <span key={i} className={i < n ? 'is-on' : ''} />)}
              </div>
              <AnimatePresence mode="wait">
                <motion.p key={n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>{VERDICTS[n]}</motion.p>
              </AnimatePresence>
            </div>
          </div>
          {n >= 3 && (
            <motion.a href="#register" className="btn btn--red" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              Break the chain on the 16th →
            </motion.a>
          )}
        </motion.div>
        <ul className="chains">
          {CHAINS.map((c, i) => (
            <motion.li key={c} variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i * 0.5}>
              <button className={on.has(i) ? 'is-on' : ''} onClick={() => toggle(i)} aria-pressed={on.has(i)}>
                <span className="box">{on.has(i) ? '✓' : ''}</span>{c}
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const TRAPS = [
  { n: '01', t: 'The Illusion of Freedom', q: '"I do what I want." Do you, though? Or do you want what you\'ve been fed?', tags: ['Freedom\'s false promise', 'When freedom enslaves'] },
  { n: '02', t: 'The Pleasure Trap', q: 'The quick hit that feels like a win, and costs you the whole day. Owned by desire, one tap at a time.', tags: ['The cost of craving', 'Prisoners of pleasure'] },
  { n: '03', t: 'The Chains Within', q: 'The habits nobody sees. The ones you hide even from yourself. A prison of our own.', tags: ['The enslaved self', 'The invisible chains'] },
  { n: '04', t: 'The Illusion of Control', q: '"I can stop anytime." Then why haven\'t you? Who\'s really holding the remote?', tags: ['Who\'s in control?', 'Slave to what?'] },
  { n: '05', t: 'The Addiction Cycle', q: 'Chase. Crave. Repeat. Guilt, tawbah, relapse. What starts as a choice. And how you actually break it.', tags: ['Caught in the cycle', 'Breaking the cycle'] },
]

function Traps() {
  const ref = useRef(null)
  const rail = useRef(null)
  const [dist, setDist] = useState(0)
  useEffect(() => {
    const m = () => rail.current && setDist(Math.max(0, rail.current.scrollWidth - window.innerWidth + 40))
    m(); window.addEventListener('resize', m)
    return () => window.removeEventListener('resize', m)
  }, [])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -dist])
  const sx = useSpring(x, { stiffness: 90, damping: 24, mass: 0.4 })
  return (
    <section id="traps" className="traps" ref={ref}>
      <div className="traps__sticky">
        <div className="wrap traps__head">
          <span className="kicker kicker--light">02 · The 5 traps</span>
          <h2>Freedom that isn't<br />actually <em>freedom.</em></h2>
          <p className="muted">What we're unpacking, one trap at a time. Keep scrolling.</p>
        </div>
        <motion.div className="traps__rail" ref={rail} style={{ x: sx }}>
          {TRAPS.map((t, i) => (
            <article key={t.n} className={`trap ${i % 2 ? 'trap--paper' : ''}`}>
              <span className="trap__n">Trap {t.n}/05</span>
              <h3>{t.t}</h3>
              <p>{t.q}</p>
              <div className="trap__tags">{t.tags.map((g) => <span key={g}>{g}</span>)}</div>
              <span className="trap__lock" aria-hidden="true">⛓</span>
            </article>
          ))}
          <a href="#register" className="trap trap--cta">
            <span className="trap__n">Exit</span>
            <h3>Break the spell.</h3>
            <p>One night. Five traps exposed. Walk out lighter.</p>
            <span className="btn btn--yellow">Lock in · PKR {EVENT.early} →</span>
          </a>
        </motion.div>
        <div className="traps__progress"><motion.span style={{ scaleX: scrollYProgress }} /></div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
function Ayah() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-120px' })
  const words = 'Have you seen the one who takes as his god his own desire?'.split(' ')
  return (
    <section className="ayah" ref={ref}>
      <div className="wrap">
        <motion.p className="ayah__ar" lang="ar" dir="rtl"
          initial={{ opacity: 0, filter: 'blur(10px)' }} animate={inView ? { opacity: 1, filter: 'blur(0px)' } : {}} transition={{ duration: 1.4 }}>
          أَرَأَيْتَ مَنِ اتَّخَذَ إِلَٰهَهُ هَوَاهُ
        </motion.p>
        <p className="ayah__en">
          {words.map((w, i) => (
            <motion.span key={i} initial={{ opacity: 0.12 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.6 + i * 0.09, duration: 0.4 }}>{w} </motion.span>
          ))}
        </p>
        <span className="ayah__ref">Surah Al-Furqan · 25:43</span>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const TOPICS = [
  { t: 'Digital dependency', d: 'Doomscrolling, screen time that eats your day, the phone you check before you check on yourself.' },
  { t: 'Lust & p*rn', d: 'The battle nobody talks about out loud. We will, without the shame spiral.' },
  { t: 'Unhealthy relationships', d: 'Situationships, "talking stages" and attachments that own your mood.' },
  { t: 'Peer pressure', d: 'When saying no costs you the group chat. Fitting in vs. being free.' },
  { t: 'Compulsive habits', d: 'Vapes, gaming marathons, the stuff that started as "just for fun".' },
  { t: 'Feeling far from Allah', d: 'When the guilt loop makes you avoid the One who can actually help.' },
]

function Topics() {
  return (
    <section className="topics grid-paper">
      <div className="wrap">
        <motion.div className="sec-head" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker">03 · Real talk</span>
          <h2>No awkward silence.<br /><em>No lectures from a distance.</em></h2>
          <p>The everyday addictions that quietly take over. Not a rehab campaign. A mirror.</p>
        </motion.div>
        <div className="topics__grid">
          {TOPICS.map((x, i) => (
            <motion.div key={x.t} className="topic" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} custom={i}
              whileHover={{ y: -6 }}>
              <span className="topic__n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{x.t}</h3>
              <p>{x.d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const SPEAKERS = [
  { name: 'Ahmed Khan', img: 'ahmed-khan' },
  { name: 'Muhammad Ali', img: 'muhammad-ali' },
  { name: 'Ali Ahmed Saeed', img: 'ali-ahmed-saeed' },
  { name: 'Raja Zia Ul Haq', img: null },
  { name: 'Dr. Mutee Ur Rehman', img: null },
]

function Speakers() {
  return (
    <section id="speakers" className="speakers">
      <Tape dark speed={50}>THE LINEUP ✦ FIVE VOICES ✦ ONE NIGHT ✦ REAL TALK, STRAIGHT UP ✦ </Tape>
      <div className="wrap">
        <motion.div className="sec-head sec-head--light" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker kicker--light">04 · Speakers</span>
          <h2>The people who'll<br /><em>tell it how it is.</em></h2>
        </motion.div>
        <div className="speakers__grid">
          {SPEAKERS.map((s, i) => (
            <motion.article key={s.name} className={`spk ${s.img ? '' : 'spk--soon'}`}
              variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} custom={i}>
              <div className="spk__frame grid-paper">
                <span className="spk__bigname" aria-hidden="true">{s.name.split(' ').slice(-1)[0]}</span>
                {s.img ? (
                  <img src={`speakers/${s.img}.webp`} alt={s.name} loading="lazy" decoding="async" />
                ) : (
                  <div className="spk__silhouette" aria-hidden="true">
                    <svg viewBox="0 0 200 240"><circle cx="100" cy="78" r="44" /><path d="M14 240c6-62 44-96 86-96s80 34 86 96z" /></svg>
                    <span className="spk__soon">Dropping soon</span>
                  </div>
                )}
                <Hazard className="spk__tape" />
              </div>
              <h3>{s.name}</h3>
              <span className="spk__role">Speaker</span>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const FLOW = [
  { t: '7:00 PM', h: 'Lock in', d: 'Check in, grab your band, find your squad. The doors close on the outside world.' },
  { t: 'The talks', h: 'Five traps, exposed', d: 'Our speakers break down the chains, one by one. No filter.' },
  { t: 'Dinner', h: 'Buffet dinner', d: 'Proper food, proper break. Dinner and refreshments are on us.' },
  { t: 'Late night', h: 'Chit-chat circles', d: 'Small circles, real questions, the stuff you\'d never ask in a crowd.' },
  { t: 'Before dawn', h: 'Quiet hours', d: 'The masjid at night hits different. Time with Allah, and Fajr together.' },
  { t: '6:00 AM', h: 'Walk out free', d: 'One thing you\'re done with, why it had a grip on you, and how to break it.' },
]

function Night() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  return (
    <section id="night" className="night grid-paper" ref={ref}>
      <div className="wrap night__grid">
        <motion.div className="sec-head night__head" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker">05 · The night</span>
          <h2>7 PM to 6 AM.<br /><em>Phone down. Guard down.</em></h2>
          <p>Talks, dinner, late night chit-chat and much more. Here's how the night flows. The full schedule drops closer to the date.</p>
          <div className="night__pics">
            <Pic name="dinner1" alt="Boys at the buffet dinner at the last Lockup" />
            <Pic name="hall" alt="The packed prayer hall during a talk at the last Lockup" />
          </div>
        </motion.div>
        <ol className="flow">
          <div className="flow__line"><motion.span style={{ scaleY: scrollYProgress }} /></div>
          {FLOW.map((f, i) => (
            <motion.li key={f.h} variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} custom={0}>
              <span className="flow__t">{f.t}</span>
              <h3>{f.h}</h3>
              <p>{f.d}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
function Highlights({ lite }) {
  const [playing, setPlaying] = useState(false)
  const loopRef = useRef(null)
  const inView = useInView(loopRef, { margin: '200px' })
  useEffect(() => {
    const v = loopRef.current
    if (!v || lite) return
    if (inView) v.play().catch(() => {}); else v.pause()
  }, [inView, lite])
  return (
    <div className="hl">
      <div className="hl__frame">
        {playing ? (
          <video src="video/highlights-720.mp4" poster="video/poster.jpg" controls autoPlay playsInline preload="auto" />
        ) : (
          <button className="hl__cover" onClick={() => setPlaying(true)} aria-label="Play the highlights video from the last Lockup Masjid">
            {lite ? (
              <img src="video/poster.jpg" alt="" />
            ) : (
              <video ref={loopRef} src="video/loop-480.mp4" poster="video/poster.jpg" muted loop playsInline preload="none" />
            )}
            <span className="hl__play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
            <span className="hl__label">Watch the recap · 2 min</span>
          </button>
        )}
      </div>
      <Hazard className="hl__tape" />
    </div>
  )
}

const GALLERY = [
  { n: 'crowd', a: 'A packed prayer hall at the last Lockup Masjid', c: 'The hall. Packed.', big: true, hd: true },
  { n: 'bands', a: 'LOCKED wristbands being handed out', c: 'You get locked. Literally.' },
  { n: 'face1', a: 'A young attendee listening closely', c: 'The face when the talk is about you.' },
  { n: 'circle2', a: 'A small late night discussion circle', c: '2 AM questions, answered.' },
  { n: 'dinner2', a: 'A plate being filled at the dinner buffet', c: 'Dinner hits different at a masjid.' },
  { n: 'phone', a: 'An attendee recording a talk on his phone', c: 'Okay, maybe one video.' },
  { n: 'face2', a: 'An attendee focused on the speaker', c: 'Plot twist: you\'re the main character.' },
  { n: 'circle3', a: 'Speakers and attendees in conversation', c: 'Real talk. Straight up.' },
  { n: 'tea', a: 'A steaming cup of chai held up in the masjid courtyard at night', c: '3 AM chai. Non-negotiable.' },
]

function LastTime({ lite }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], [-24, 24])
  const y2 = useTransform(scrollYProgress, [0, 1], [24, -24])
  return (
    <section id="last-time" className="last" ref={ref}>
      <div className="wrap">
        <div className="last__top">
          <motion.div className="sec-head sec-head--light" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <span className="kicker kicker--light">06 · Last time</span>
            <h2>Find yourself<br /><em>in here.</em></h2>
            <p>Bahria Grand Mosque, last edition. Hundreds of boys, one roof, a whole night. This is what you're signing up for.</p>
            <ul className="proof">
              <li><b>All night</b><span>7 PM to Fajr, every edition</span></li>
              <li><b>Since 2011</b><span>Youth Club, inspiring +ve change</span></li>
            </ul>
          </motion.div>
          <Highlights lite={lite} />
        </div>
        <div className="mosaic">
          {GALLERY.map((g, i) => (
            <motion.figure key={g.n} className={`tile ${g.big ? 'tile--big' : ''}`}
              initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.7, ease, delay: (i % 4) * 0.06 }}>
              <motion.div className="tile__in" style={!lite ? { y: i % 2 ? y1 : y2 } : undefined}>
                <Pic name={g.n} alt={g.a} hd={g.hd} />
              </motion.div>
              <figcaption>{g.c}</figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
function Register() {
  const [f, setF] = useState({ name: '', age: '', phone: '', area: '', group: '1' })
  const [err, setErr] = useState({})
  const [done, setDone] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const groupN = Number(f.group)
  const price = EVENT.early
  const total = price * groupN
  const msg = useMemo(() => encodeURIComponent(
    `Assalamu alaikum! I want to register for Lockup Masjid '27 (ENSLAVED!).\n\nName: ${f.name}\nAge: ${f.age}\nPhone: ${f.phone}\nArea: ${f.area}\nPeople: ${f.group} (PKR ${total})`
  ), [f, total])
  const submit = (e) => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 2) x.name = 'Your full name, please.'
    const a = Number(f.age)
    if (!(a >= 14 && a <= 24)) x.age = 'Lockup is for ages 14 to 24.'
    if (f.phone.replace(/\D/g, '').length < 10) x.phone = 'A number we can reach you on.'
    setErr(x)
    if (Object.keys(x).length) return
    setDone(true)
    window.open(`https://wa.me/${EVENT.phoneIntl}?text=${msg}`, '_blank', 'noopener')
  }
  return (
    <section id="register" className="reg">
      <Tape speed={36}>THEME THIS TIME: <b>ENSLAVED!</b> ✦ CHASE. CRAVE. REPEAT. ✦ BREAK THE SPELL ✦ WHO'S IN CONTROL? ✦ </Tape>
      <div className="wrap reg__grid">
        <motion.div className="reg__pitch" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker kicker--light">07 · Tickets</span>
          <h2>Break the<br />chain.</h2>
          <p>Spots are limited. Your excuses aren't. Registration closes <b>{EVENT.deadline}</b>.</p>
          <div className="price">
            <div className="price__row">
              <s>PKR {EVENT.full.toLocaleString()}</s>
              <b>PKR {EVENT.early}</b>
            </div>
            <span>Early bird &amp; group discount</span>
            <ul>
              <li>All-night program, 7 PM to 6 AM</li>
              <li>Talks by all five speakers</li>
              <li>Dinner &amp; refreshments included</li>
              <li>Late night chit-chat circles</li>
            </ul>
          </div>
          <a className="btn btn--paper" href={EVENT.maps} target="_blank" rel="noopener"><svg className="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg> Directions to the mosque</a>
          <p className="reg__help">Questions? Call or WhatsApp <a href={EVENT.wa} target="_blank" rel="noopener">{EVENT.phone}</a></p>
        </motion.div>

        <motion.form className="form" onSubmit={submit} noValidate variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={1}>
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" className="form__done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
                <span className="form__lock">🔓</span>
                <h3>Almost locked in, {f.name.split(' ')[0]}.</h3>
                <p>We've opened WhatsApp with your details. Hit send and our team will confirm your spot and payment.</p>
                <a className="btn btn--red" href={`https://wa.me/${EVENT.phoneIntl}?text=${msg}`} target="_blank" rel="noopener">WhatsApp didn't open? Tap here</a>
                <button type="button" className="linkbtn" onClick={() => setDone(false)}>Edit details</button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="form__head">
                  <h3>Lock in your spot</h3>
                  <span>Takes 30 seconds</span>
                </div>
                <Field label="Full name" error={err.name}>
                  <input value={f.name} onChange={set('name')} autoComplete="name" placeholder="Muhammad Hamza" />
                </Field>
                <div className="form__row">
                  <Field label="Age" error={err.age}>
                    <input value={f.age} onChange={set('age')} inputMode="numeric" placeholder="14–24" />
                  </Field>
                  <Field label="Coming as">
                    <select value={f.group} onChange={set('group')}>
                      <option value="1">Just me</option>
                      <option value="2">Me + 1</option>
                      <option value="3">Squad of 3</option>
                      <option value="4">Squad of 4</option>
                      <option value="5">Squad of 5+</option>
                    </select>
                  </Field>
                </div>
                <Field label="WhatsApp number" error={err.phone}>
                  <input value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="03xx xxxxxxx" />
                </Field>
                <Field label="Area in Lahore (optional)">
                  <input value={f.area} onChange={set('area')} placeholder="e.g. Bahria Town" />
                </Field>
                <div className="form__total">
                  <span>{groupN > 1 ? `${groupN} × PKR ${price}` : 'Your ticket'}</span>
                  <motion.b key={total} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>PKR {total.toLocaleString()}</motion.b>
                </div>
                <motion.button type="submit" className="btn btn--red btn--lg btn--block" whileTap={{ scale: 0.97 }}>
                  Lock me in →
                </motion.button>
                <p className="form__note">Sends your details to our team on WhatsApp. They'll confirm your spot and how to pay.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>
      </div>
    </section>
  )
}

function Field({ label, error, children }) {
  return (
    <label className={`field ${error ? 'field--err' : ''}`}>
      <span>{label}</span>
      {children}
      <AnimatePresence>{error && <motion.em initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.em>}</AnimatePresence>
    </label>
  )
}

/* ------------------------------------------------------------------ */
const FAQS = [
  ['Who can come?', 'Lockup Masjid is for boys aged 14 to 24.'],
  ['When and where exactly?', `It starts Saturday 16 January at 7:00 PM and ends Sunday 17 January at 6:00 AM, at ${EVENT.venue}.`],
  ['How much is it?', `The full price is PKR ${EVENT.full.toLocaleString()}. Early bird and group registrations are PKR ${EVENT.early}. Registration closes ${EVENT.deadline}.`],
  ['Is food included?', 'Yes. Dinner and refreshments are included in your ticket.'],
  ['Do I have to stay the whole night?', 'It\'s an all-night program and the best parts happen late. Plan to stay from 7 PM till 6 AM.'],
  ['Can I come with friends?', 'Yes, and you should. Pick your squad size in the form and the group price applies.'],
  ['Something else?', <>Call or WhatsApp us on <a href={EVENT.wa} target="_blank" rel="noopener">{EVENT.phone}</a>.</>],
]

function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="faq grid-paper">
      <div className="wrap faq__grid">
        <motion.div className="sec-head" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker">08 · The deets</span>
          <h2>The deets.</h2>
          <p>Everything you (and your parents) want to know.</p>
        </motion.div>
        <div className="faq__list">
          {FAQS.map(([q, a], i) => (
            <div key={q} className={`qa ${open === i ? 'is-open' : ''}`}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                {q}<span className="qa__icon" aria-hidden="true" />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div className="qa__a" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }}>
                    <p>{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
function Finale() {
  return (
    <section className="finale">
      <div className="wrap">
        <motion.p className="finale__q" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }}>
          Are you really as free<br />as you think you are?
        </motion.p>
        <motion.a href="#register" className="btn btn--red btn--lg" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
          Find out on the 16th →
        </motion.a>
      </div>
      <footer className="foot">
        <div className="wrap foot__row">
          <div className="foot__brand">
            <img src="img/yc-logo.png" alt="Youth Club" width="40" height="42" />
            <div><b>Youth Club</b><span>inspiring +ve change · since 2011</span></div>
          </div>
          <div className="foot__info">
            <a href={EVENT.maps} target="_blank" rel="noopener">{EVENT.venue} ↗</a>
            <a href={EVENT.wa} target="_blank" rel="noopener">{EVENT.phone}</a>
            <span>lockup.youthclub.pk</span>
          </div>
        </div>
      </footer>
    </section>
  )
}

function MobileBar() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => {
      const reg = document.getElementById('register')
      const r = reg ? reg.getBoundingClientRect() : null
      const inReg = r && r.top < window.innerHeight && r.bottom > 0
      setShow(window.scrollY > window.innerHeight * 0.8 && !inReg)
    }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="mbar" initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
          <div><b>Sat 16 Jan · 7 PM</b><span><s>1400</s> PKR {EVENT.early}</span></div>
          <a href="#register" className="btn btn--red">Lock in →</a>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Progress() {
  const { scrollYProgress } = useScroll()
  return <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
}

export default function App() {
  const lite = useLite()
  return (
    <MotionConfig reducedMotion="user">
      <Progress />
      <Nav />
      <main>
        <Hero />
        <Tape speed={34}>THEME THIS TIME: <b>ENSLAVED!</b> ✦ WHO'S IN CONTROL? ✦ THE CHAINS WE CHOOSE ✦ HOOKED. ✦ WHAT OWNS YOU? ✦ </Tape>
        <VibeCheck />
        <Traps />
        <Topics />
        <Speakers />
        <Night />
        <LastTime lite={lite} />
        <Register />
        <FAQ />
        <Finale />
      </main>
      <MobileBar />
    </MotionConfig>
  )
}
