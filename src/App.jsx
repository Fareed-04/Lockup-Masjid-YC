import React, { useEffect, useRef, useState } from 'react'
import {
  motion, MotionConfig, AnimatePresence, useScroll, useTransform, useSpring, useInView,
} from 'framer-motion'

/* ------------------------------------------------------------------ */
/* Event facts: every value here comes from the final poster / DRF.    */
/* ------------------------------------------------------------------ */
const EVENT = {
  start: new Date('2027-01-16T19:00:00+05:00'),
  deadline: 'Fri, 15 Jan',
  venue: 'Bahria Grand Jamia Mosque, Lahore',
  phone: '0309 4923 923',
  maps: 'https://maps.app.goo.gl/GFau4GuQ6HK2KCLX8',
  full: 1400,
  early: 900,
}
const waLink = (text) => `https://wa.me/923094923923?text=${encodeURIComponent(text)}`
const WA_REGISTER = waLink("Assalamu alaikum! I'd like to register for Lockup Masjid '27.\n\nName:\nAge:\nHow many people:")
const REGISTER_URL = WA_REGISTER // swap for the Tally form link when it arrives
const WA_ASK = waLink("Assalamu alaikum! I have a question about Lockup Masjid '27.")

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

const Pin = () => (
  <svg className="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>
)
const WaIcon = () => (
  <svg className="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z" /></svg>
)

/* ------------------------------------------------------------------ */
function Tape({ children, dark = false, speed = 40 }) {
  const items = Array.from({ length: 6 })
  return (
    <div className={`tape ${dark ? 'tape--dark' : ''}`} aria-hidden="true">
      <div className="tape__track" style={{ animationDuration: `${speed}s` }}>
        {items.map((_, i) => <span key={i} className="tape__run">{children}</span>)}
      </div>
    </div>
  )
}

function Hazard({ className = '' }) {
  return <div className={`hazard ${className}`} aria-hidden="true" />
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
  const links = [['#talks', 'The talks'], ['#speakers', 'Speakers'], ['#night', 'The night'], ['#last-edition', 'Last edition'], ['#faq', 'The deets']]
  return (
    <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
      <a href="#top" className="nav__brand" aria-label="Youth Club Lahore, back to top">
        <img src="img/yc-logo.png" alt="" width="34" height="36" />
        <span>Youth Club Lahore</span>
      </a>
      <nav className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Sections">
        {links.map(([h, t]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
      </nav>
      <a href={REGISTER_URL} target="_blank" rel="noopener" className="btn btn--red nav__cta">Lock in · PKR {EVENT.early}</a>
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
        <div key={l} className="count__cell"><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>
      ))}
    </div>
  )
}

function Details() {
  return (
    <motion.div className="deets" variants={rise} initial="hidden" animate="show" custom={8}>
      <div className="deets__head">
        <h2>The details</h2>
        <div className="deets__count"><span>Doors open in</span><Countdown /></div>
      </div>
      <dl className="deets__grid">
        <div><dt>Date &amp; time</dt><dd><b>Sat 16 Jan · 7:00 PM</b><span>to Sun 17 Jan · 6:00 AM</span></dd></div>
        <div>
          <dt>Location</dt>
          <dd>
            <b>Bahria Grand Jamia Mosque</b>
            <a href={EVENT.maps} target="_blank" rel="noopener" className="deets__map"><Pin /> Lahore · Get directions ↗</a>
          </dd>
        </div>
        <div><dt>Who is it for</dt><dd><b>Boys · Ages 14–24</b><span>Dinner &amp; refreshments included</span></dd></div>
        <div>
          <dt>Ticket</dt>
          <dd><b><s>PKR {EVENT.full.toLocaleString()}</s> PKR {EVENT.early}</b><span>Early bird &amp; group · closes {EVENT.deadline}</span></dd>
        </div>
      </dl>
    </motion.div>
  )
}

function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const lockY = useTransform(scrollYProgress, [0, 1], [0, 70])
  const alertR = useTransform(scrollYProgress, [0, 1], [8, 30])
  return (
    <section id="top" className="hero grid-paper" ref={ref}>
      <div className="hero__inner">
        <div className="stage" aria-label="Lockup Masjid. Theme this time: Enslaved!" role="img">
          <motion.img src="brand/title.webp" alt="" className="stage__title"
            initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, ease, delay: 0.1 }} />
          <motion.div className="stage__lock" style={{ y: lockY }}>
            <motion.img src="brand/lock.webp" alt=""
              initial={{ opacity: 0, y: -90, rotate: -18 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 70, damping: 11, delay: 0.35 }} />
          </motion.div>
          <motion.img src="brand/tape.webp" alt="" className="stage__tape"
            initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }}
            transition={{ duration: 1.1, ease, delay: 0.75 }} />
          <motion.div className="stage__alert" style={{ rotate: alertR }}>
            <motion.img src="brand/alert.webp" alt=""
              initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease, delay: 1 }} />
          </motion.div>
          <motion.img src="brand/enslaved.webp" alt="" className="stage__banner"
            initial={{ clipPath: 'inset(0 0 0 100%)' }} animate={{ clipPath: 'inset(0 0 0 0%)' }}
            transition={{ duration: 1, ease, delay: 1.2 }} />
          <h1 className="sr-only">Lockup Masjid</h1>
        </div>

        <div className="hero__copy">
          <motion.p className="hero__lede" variants={rise} initial="hidden" animate="show" custom={6}>
            <s>You think you're free.</s> You're just on autopilot.
          </motion.p>
          <motion.p className="hero__desc" variants={rise} initial="hidden" animate="show" custom={7}>
            The scroll. The cravings. The "last time, I promise." One night in the masjid to find out what's really running your life, and how to take it back.
          </motion.p>
          <motion.p className="hero__night" variants={rise} initial="hidden" animate="show" custom={7.5}>
            Talks, Games, Dinner, Midnight Discussions. <b>A Night Beyond the Ordinary!</b>
          </motion.p>
          <motion.div className="hero__ctas" variants={rise} initial="hidden" animate="show" custom={8}>
            <a href={REGISTER_URL} target="_blank" rel="noopener" className="btn btn--red btn--lg">Lock in your spot <span className="arr">→</span></a>
            <a href="#talks" className="btn btn--ghost btn--lg">See the talks</a>
          </motion.div>
        </div>
      </div>
      <div className="hero__deetswrap"><Details /></div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const TALKS = [
  { t: 'Emotional obsession', q: 'The phone you can\'t put down, the person you can\'t stop checking. Digital dependency and attachments that quietly start running your mood.', tag: 'Who\'s in control?' },
  { t: 'Slavery to sexual desires', q: 'Lust and p*rn: the battle nobody talks about out loud. We will, honestly and without the shame spiral.', tag: 'Owned by desire' },
  { t: 'Slaves to dopamine', q: 'Reels, gaming marathons, vapes, the next quick hit. What started as "just for fun" now decides your day.', tag: 'Chase. Crave. Repeat.' },
  { t: 'Craving for validation', q: 'Likes, approval and toxic relationships. When other people\'s opinion becomes the chain you wear.', tag: 'The chains we choose' },
]

function Talks() {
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
    <section id="talks" className="traps" ref={ref}>
      <div className="traps__sticky">
        <div className="wrap traps__head">
          <span className="kicker kicker--light">The talks</span>
          <h2>Freedom that isn't<br />actually <em>freedom.</em></h2>
          <p className="muted">The everyday addictions that quietly take over. Not a rehab campaign, a mirror. Keep scrolling.</p>
        </div>
        <motion.div className="traps__rail" ref={rail} style={{ x: sx }}>
          {TALKS.map((t, i) => (
            <article key={t.t} className={`trap ${i % 2 ? 'trap--paper' : ''}`}>
              <span className="trap__n">Trap {String(i + 1).padStart(2, '0')}</span>
              <h3>{t.t}</h3>
              <p>{t.q}</p>
              <div className="trap__tags"><span>{t.tag}</span></div>
            </article>
          ))}
          <a href={REGISTER_URL} target="_blank" rel="noopener" className="trap trap--cta">
            <img src="brand/cage.webp" alt="" aria-hidden="true" className="trap__cage" loading="lazy" />
            <span className="trap__n">Exit</span>
            <h3>Break the spell.</h3>
            <p>One night. Real talk. Walk out lighter.</p>
            <span className="btn btn--dark">Lock in · PKR {EVENT.early} →</span>
          </a>
        </motion.div>
        <div className="traps__progress"><motion.span style={{ scaleX: scrollYProgress }} /></div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const SPEAKERS = [
  { name: 'Muhammad Ali', img: 'muhammad-ali' },
  { name: 'Ahmed Khan', img: 'ahmed-khan' },
  { name: 'Raja Zia Ul Haq', img: 'raja-zia' },
  { name: 'Ali Ahmed Saeed', img: 'ali-ahmed-saeed' },
  { name: 'Dr. Mutee Ur Rehman', img: 'dr-mutee' },
]

function Speakers() {
  return (
    <section id="speakers" className="speakers">
      <Tape dark speed={50}>THE LINEUP ✦ FIVE VOICES ✦ ONE NIGHT ✦ REAL TALK, STRAIGHT UP ✦ </Tape>
      <div className="wrap">
        <motion.div className="sec-head sec-head--light" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker kicker--light">Speakers</span>
          <h2>The people who'll<br /><em>tell it how it is.</em></h2>
        </motion.div>
        <div className="speakers__grid">
          {SPEAKERS.map((s, i) => (
            <motion.article key={s.name} className="spk"
              variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} custom={i}>
              <div className="spk__frame grid-paper">
                <img src={`speakers/${s.img}.webp`} alt={s.name} loading="lazy" decoding="async" />
                <Hazard className="spk__tape" />
              </div>
              <h3>{s.name}</h3>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const FLOW = [
  { t: '7:00 PM', h: 'Lock in', d: 'Check in, grab your band, find your squad.' },
  { h: '5 traps exposed', d: 'The talks. No filter.' },
  { h: 'Buffet dinner', d: 'Dinner and refreshments are on us.' },
  { h: 'Competitive games', d: 'Squad vs squad, with a special giveaway for the winners.' },
  { h: 'Midnight 1-on-1 discussions', d: 'Sit with a speaker and ask what you\'d never ask in a crowd.' },
  { h: 'Qiyam ul Layl', d: 'Night prayer together in the masjid.' },
  { h: 'Quiet hour', d: 'Just you and Allah, before Fajr.' },
  { t: '6:00 AM', h: 'Walk out free', d: 'Lighter than you walked in.' },
]

function Night() {
  return (
    <section id="night" className="night grid-paper">
      <div className="wrap night__grid">
        <motion.div className="night__head" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker">The night</span>
          <h2>7 PM to 6 AM.<br /><em>Phone down. Guard down.</em></h2>
          <div className="night__pics">
            <figure><Pic name="nightcrowd" alt="A Youth Club volunteer facing a packed hall during a talk" /></figure>
            <figure><Pic name="nighthalaqa" alt="A speaker answering a question up close in a late-night halaqa" /></figure>
          </div>
        </motion.div>
        <ol className="flow">
          {FLOW.map((f, i) => (
            <motion.li key={f.h} variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-30px' }} custom={i * 0.4}>
              <span className="flow__n">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{f.h}{f.t && <small>{f.t}</small>}</h3>
                <p>{f.d}</p>
              </div>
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
            {lite ? <img src="video/poster.jpg" alt="" /> : <video ref={loopRef} src="video/loop-480.mp4" poster="video/poster.jpg" muted loop playsInline preload="none" />}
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
  { n: 'crowd', a: 'A packed prayer hall at the last Lockup Masjid', size: 'big', hd: true },
  { n: 'bands', a: 'LOCKED wristbands being handed out' },
  { n: 'face1', a: 'A young attendee listening closely' },
  { n: 'halaqa1', a: 'Boys gathered around a speaker in a late-night halaqa', size: 'wide' },
  { n: 'circle2', a: 'Speakers answering questions from the panel' },
  { n: 'dinner2', a: 'A plate being filled at the dinner buffet' },
  { n: 'halaqa2', a: 'A speaker deep in conversation in a small circle', size: 'wide' },
  { n: 'phone', a: 'An attendee recording a talk on his phone' },
  { n: 'tea', a: 'A steaming cup of chai held up in the masjid courtyard at night' },
  { n: 'circle3', a: 'A speaker sitting among the boys, answering questions' },
  { n: 'face2', a: 'An attendee focused on the speaker' },
]

function LastEdition({ lite }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], [-24, 24])
  const y2 = useTransform(scrollYProgress, [0, 1], [24, -24])
  return (
    <section id="last-edition" className="last" ref={ref}>
      <div className="wrap">
        <div className="last__top">
          <motion.div className="sec-head sec-head--light" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <span className="kicker kicker--light">The last edition</span>
            <h2>You had to<br /><em>be there!!</em></h2>
            <p>Hundreds showed up. The Masjid stayed alive all night. From talks and activities to late-night reflections, here's a glimpse of what went down at the last Lockup Masjid last year.</p>
          </motion.div>
          <Highlights lite={lite} />
        </div>
        <div className="mosaic">
          {GALLERY.map((g, i) => (
            <motion.figure key={g.n} className={`tile ${g.size ? `tile--${g.size}` : ''}`}
              initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.7, ease, delay: (i % 4) * 0.06 }}>
              <motion.div className="tile__in" style={!lite ? { y: i % 2 ? y1 : y2 } : undefined}>
                <Pic name={g.n} alt={g.a} hd={g.hd} />
              </motion.div>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
function BreakChain() {
  return (
    <section id="register" className="reg">
      <Tape speed={36}>THEME THIS TIME: <b>ENSLAVED!</b> ✦ CHASE. CRAVE. REPEAT. ✦ BREAK THE SPELL ✦ WHO'S IN CONTROL? ✦ </Tape>
      <div className="wrap reg__grid">
        <motion.div className="reg__pitch" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker kicker--light">Register</span>
          <h2>Break the<br />chain.</h2>
          <p>Spots are limited. Your excuses aren't. Registration closes <b>Friday 15 January</b>.</p>
        </motion.div>
        <motion.div className="price" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={1}>
          <div className="price__row">
            <s>PKR {EVENT.full.toLocaleString()}</s>
            <b>PKR {EVENT.early}</b>
          </div>
          <span>Early bird &amp; group discount</span>
          <ul>
            <li>All-night program, 7 PM to 6 AM</li>
            <li>Talks by all five speakers</li>
            <li>Dinner &amp; refreshments included</li>
            <li>Midnight group discussions</li>
          </ul>
          <a href={REGISTER_URL} target="_blank" rel="noopener" className="btn btn--yellow price__btn">Register now →</a>
          <p className="reg__help">Questions? WhatsApp <a href={WA_ASK} target="_blank" rel="noopener">{EVENT.phone}</a> (messages only, no calls)</p>
        </motion.div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
const FAQS = [
  ['How do I register?', <>Tap any "Register now" or "Lock in" button and fill in the short form. Our team will confirm your spot and how to pay.</>],
  ['Who can come?', 'Lockup Masjid is for boys aged 14 to 24.'],
  ['When and where exactly?', <>It starts Saturday 16 January at 7:00 PM and ends Sunday 17 January at 6:00 AM, at {EVENT.venue}. <a href={EVENT.maps} target="_blank" rel="noopener">Get directions</a>.</>],
  ['How much is it?', `The full price is PKR ${EVENT.full.toLocaleString()}. Early bird and group registrations are PKR ${EVENT.early}. Registration closes ${EVENT.deadline}.`],
  ['Is food included?', 'Yes. Buffet dinner and refreshments are included in your ticket.'],
  ['Do I have to stay the whole night?', 'It\'s an all-night program and the best parts happen late. Plan to stay from 7 PM till 6 AM.'],
  ['Can I come with friends?', 'Yes, and you should. Mention how many people in your WhatsApp message and the group price applies.'],
  ['Something else?', <>WhatsApp us on <a href={WA_ASK} target="_blank" rel="noopener">{EVENT.phone}</a>. Messages only, please, no calls.</>],
]

function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="faq grid-paper">
      <div className="wrap faq__grid">
        <motion.div className="sec-head" variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <span className="kicker">FAQ</span>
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
      <img src="brand/masjid.webp" alt="" aria-hidden="true" className="finale__masjid" loading="lazy" />
      <div className="wrap">
        <motion.p className="finale__q" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }}>
          Are you really as free<br />as you think you are?
        </motion.p>
        <div className="finale__ctas">
          <motion.a href={REGISTER_URL} target="_blank" rel="noopener" className="btn btn--red btn--lg" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            Find out on the 16th →
          </motion.a>
          <a href={EVENT.maps} target="_blank" rel="noopener" className="btn btn--paper btn--lg"><Pin /> Directions to the mosque</a>
        </div>
      </div>
      <footer className="foot">
        <div className="wrap foot__row">
          <div className="foot__brand">
            <img src="img/yc-logo.png" alt="Youth Club" width="40" height="42" />
            <div><b>Youth Club Lahore</b><span>inspiring +ve change · since 2011</span></div>
          </div>
          <div className="foot__info">
            <a href={EVENT.maps} target="_blank" rel="noopener">{EVENT.venue} ↗</a>
            <a href={WA_ASK} target="_blank" rel="noopener" className="foot__wa"><WaIcon /> {EVENT.phone} <small>(WhatsApp only, no calls)</small></a>
          </div>
        </div>
        <p className="wrap foot__legal">Youth Club is a Section 42 Registered Entity With The SECP</p>
      </footer>
    </section>
  )
}

function MobileBar() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.8)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="mbar" initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
          <div><b>Sat 16 Jan · 7 PM</b><span><s>1400</s> PKR {EVENT.early}</span></div>
          <a href={REGISTER_URL} target="_blank" rel="noopener" className="btn btn--red">Lock in →</a>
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
        <Talks />
        <Speakers />
        <Night />
        <LastEdition lite={lite} />
        <BreakChain />
        <FAQ />
        <Finale />
      </main>
      <MobileBar />
    </MotionConfig>
  )
}
