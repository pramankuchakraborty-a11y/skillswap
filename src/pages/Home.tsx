import { motion, useReducedMotion, type Variants } from "framer-motion";
import { lazy, Suspense, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarClock, Check, Coins, GraduationCap, HandCoins, HeartHandshake, Star, Sparkles, WalletCards } from "lucide-react";
import { Link } from "wouter";
import SkillCard from "@/components/SkillCard";
import ScrollReveal from "@/components/ScrollReveal";
import { useSkillSwap } from "@/components/SkillSwapProvider";

const CinematicScene = lazy(() => import("@/components/CinematicScene"));

const steps = [
  { n: "01", title: "Discover", text: "Find generous people who can teach what you’re excited to learn.", icon: Sparkles },
  { n: "02", title: "Exchange", text: "Book a session with SkillSwap credits, not your credit card.", icon: HeartHandshake },
  { n: "03", title: "Grow", text: "Share your own know-how and keep the good learning going.", icon: GraduationCap },
];

const heroStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.06 } },
};
const heroReveal: Variants = {
  hidden: { opacity: 0, y: 13 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.46, ease: "easeOut" } },
};

export default function Home() {
  const { state, currentMember } = useSkillSwap();
  const reduceMotion = useReducedMotion();
  const featured = state.offers.slice(0, 3);

  function moveHeroLayers(event: ReactPointerEvent<HTMLDivElement>) {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 2 - 1;
    const y = (event.clientY - rect.top) / rect.height * 2 - 1;
    event.currentTarget.querySelectorAll<HTMLElement>("[data-parallax-layer]").forEach((layer) => {
      const strength = Number(layer.dataset.parallaxLayer ?? 1);
      layer.style.translate = `${(x * strength).toFixed(2)}px ${(y * strength * 0.7).toFixed(2)}px`;
    });
  }

  function resetHeroLayers(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.querySelectorAll<HTMLElement>("[data-parallax-layer]").forEach((layer) => { layer.style.translate = ""; });
  }

  return (
    <main>
      <section className="hero-section">
        <Suspense fallback={null}><CinematicScene /></Suspense>
        <div className="hero-grid-mark" aria-hidden="true" />
        <div className="hero-content-wrap">
          <motion.div className="hero-copy" variants={heroStagger} initial={reduceMotion ? false : "hidden"} animate="visible">
            <motion.div className="eyebrow" variants={heroReveal}><span className="eyebrow-dot" /> KNOWLEDGE, IN GOOD COMPANY</motion.div>
            <motion.h1 variants={heroReveal}>Your skills.<br /><em>Their knowledge.</em><br />A better way to grow.</motion.h1>
            <motion.p className="hero-subtitle" variants={heroReveal}>Share what you know, learn what you love and exchange knowledge through a community built on skills, not money.</motion.p>
            <motion.div className="hero-actions" variants={heroReveal}>
              <Link href="/explore" className="button button-dark button-large" data-magnetic>Explore skills <ArrowUpRight size={18} /></Link>
              <a href="#how-it-works" className="button button-quiet button-large">How it works <ArrowDown size={16} /></a>
            </motion.div>
            <motion.div className="hero-social-proof" variants={heroReveal}>
              <div className="avatar-stack" aria-hidden="true"><span className="avatar tone-coral">MC</span><span className="avatar tone-sage">NP</span><span className="avatar tone-gold">SR</span><span className="avatar tone-lavender">JL</span></div>
              <div><div className="hero-rating"><Star size={13} fill="currentColor" /> <strong>4.9/5</strong> from skill-sharers</div><span className="social-proof-note">A little knowledge goes a long way.</span></div>
            </motion.div>
          </motion.div>
          <div className={`hero-art ${reduceMotion ? "motion-off" : ""}`} aria-label="A preview of a Python mentoring session and earned SkillSwap credits" onPointerMove={moveHeroLayers} onPointerLeave={resetHeroLayers}>
            <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
            <div className="hero-floating credit-earn-card" data-parallax-layer="7"><span className="coin-icon"><Coins size={19} /></span><span><strong>+3 credits</strong><small>earned together</small></span><span className="rise-arrow">↗</span></div>
            <div className="hero-floating float-design" data-parallax-layer="-6"><span className="tiny-swatch swatch-peach" /> <span><strong>UI/UX design</strong><small>with Nina Park</small></span></div>
            <div className="hero-floating float-language" data-parallax-layer="5"><span className="language-mark">Aa</span><span><strong>English speaking</strong><small>find your flow</small></span></div>
            <div className="hero-floating float-rating" data-parallax-layer="-5"><span className="star-round"><Star size={17} fill="currentColor" /></span><span><strong>4.9 mentor rating</strong><small>from 28 sessions</small></span></div>
            <motion.article className="hero-session-card" data-tilt-card data-parallax-layer="-2" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.18, ease: "easeOut" }}>
              <div className="session-card-heading"><span className="session-label">COMMUNITY PICK</span><span className="session-bookmark">↗</span></div>
              <div className="python-art" aria-hidden="true"><div className="python-loop python-loop-blue">Py</div><div className="python-loop python-loop-yellow">✳</div><span className="python-orbit orbit-a" /><span className="python-orbit orbit-b" /><span className="python-dot" /></div>
              <p className="session-card-kicker">PROGRAMMING · BEGINNER</p>
              <h2>Python for<br />beginners</h2>
              <div className="session-mentor-row"><span className="avatar avatar-medium tone-olive">AM</span><span><strong>Alex Morgan</strong><small>Patient, practical mentor</small></span><span className="mentor-card-rating"><Star size={13} fill="currentColor" /> 4.9</span></div>
              <div className="session-meta-row"><span><CalendarClock size={15} /> 60 minutes</span><span><Coins size={15} /> 3 credits</span></div>
              <Link href="/explore" className="button button-coral session-cta">Book a session <ArrowRight size={15} /></Link>
            </motion.article>
            <span className="hero-art-caption">A good exchange feels like this.</span>
          </div>
        </div>
        <div className="hero-bottom-line"><span>SKILLS ARE BETTER SHARED</span><span>Scroll to explore <ArrowDown size={14} /></span></div>
      </section>

      <section id="how-it-works" className="how-section section-dark">
        <div className="section-inner">
          <ScrollReveal className="section-intro section-intro-light"><span className="eyebrow eyebrow-light">A DIFFERENT KIND OF CURRENCY</span><h2>Learning is better<br />when it’s shared<span className="coral-dot">.</span></h2><p>Good things happen when everyone has something to teach—and something to learn.</p></ScrollReveal>
          <div className="steps-grid">{steps.map((step, index) => {
            const Icon = step.icon;
            return <motion.article key={step.n} className="step-card" data-tilt-card initial={reduceMotion ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.25 }} transition={{ delay: index * 0.12, duration: 0.5 }}>
              <div className="step-top"><span>{step.n}</span><span className="step-icon"><Icon size={21} /></span></div><h3>{step.title}</h3><p>{step.text}</p><span className="step-accent-line" />
            </motion.article>;
          })}</div>
          <div className="section-footnote"><span className="tiny-loop">↻</span> Each new connection makes the circle a little bigger.</div>
        </div>
      </section>

      <section id="explore-preview" className="market-preview section-cream">
        <div className="section-inner">
          <ScrollReveal className="section-heading-row"><div><span className="eyebrow">A WORLD OF THINGS TO LEARN</span><h2>Find your next<br /><em>“I’ve got this.”</em></h2></div><Link href="/explore" className="button button-outline">Explore all skills <ArrowUpRight size={16} /></Link></ScrollReveal>
          <p className="market-section-copy">Start somewhere curious. Leave a little more capable.</p>
          <div className="featured-skill-grid">{featured.map((offer) => <SkillCard key={offer.id} offer={offer} currentMemberId={currentMember.id} compact />)}</div>
          <div className="browse-skill-row"><span>Also on the table</span><span className="skill-chips"><span>Video editing</span><span>English speaking</span><span>Digital marketing</span><span>Graphic design</span></span></div>
        </div>
      </section>

      <section className="credit-section section-dark">
        <div className="section-inner credit-layout">
          <ScrollReveal className="credit-copy"><span className="eyebrow eyebrow-light">FAIR BY DESIGN</span><h2>Your time is<br />your <em>currency.</em></h2><p>Every member starts with credits. Use them to learn, earn them by sharing, and pass the value along—no money changes hands.</p><Link href="/wallet" className="text-link text-link-light">Meet your wallet <ArrowRight size={16} /></Link></ScrollReveal>
          <ScrollReveal className="exchange-reveal" delay={0.08}>
            <div className="exchange-visual tilt-card">
            <div className="exchange-note"><span className="exchange-note-icon"><HandCoins size={18} /></span><span><strong>A session, exchanged</strong><small>60 minutes of Python, shared</small></span><span className="exchange-note-dot" /></div>
            <div className="exchange-flow">
              <div className="exchange-person"><span className="avatar avatar-large tone-coral">MC</span><strong>Maya</strong><small>learning Python</small><span className="balance-before">10 credits</span><span className="balance-change balance-out">−3 <Coins size={13} /></span><span className="balance-after">7 credits</span></div>
              <div className="exchange-line"><span className="flow-particle particle-one" /><span className="flow-particle particle-two" /><span className="exchange-center"><Coins size={24} /></span><span className="exchange-line-arrow">↔</span><small>SESSION<br />COMPLETE</small></div>
              <div className="exchange-person"><span className="avatar avatar-large tone-olive">AM</span><strong>Alex</strong><small>sharing Python</small><span className="balance-before">10 credits</span><span className="balance-change balance-in">+3 <Coins size={13} /></span><span className="balance-after">13 credits</span></div>
            </div>
            <div className="exchange-caption"><Check size={14} /> Credits move when the session is complete—not before.</div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section id="about" className="product-section section-ivory">
        <div className="section-inner">
          <ScrollReveal className="section-heading-row product-heading"><div><span className="eyebrow">SMALL TOOLS. BIG MOMENTUM.</span><h2>Built around<br />the way we <em>grow.</em></h2></div><p>All the little details that make sharing knowledge feel natural, not transactional.</p></ScrollReveal>
          <ScrollReveal className="product-showcase-grid" delay={0.05}>
            <article className="showcase-card wallet-showcase" data-tilt-card><div className="showcase-text"><span className="showcase-index">01 / YOUR WALLET</span><h3>A balance that<br />keeps things moving.</h3><p>See what you’ve earned, what you’ve shared, and what you can learn next.</p><Link href="/wallet" className="showcase-link">Open wallet <ArrowUpRight size={15} /></Link></div><div className="wallet-mockup"><div className="mock-window-bar"><span /><span /><span /><small>MY CREDITS</small></div><div className="wallet-mock-balance"><span>AVAILABLE TO LEARN</span><strong>{currentMember.credits} <small>credits</small></strong><div className="wallet-mini-meter"><i /></div><small className="wallet-next-note">Your next skill is closer than you think.</small></div><div className="wallet-mini-activity"><span className="activity-dot coral-activity">↗</span><span><strong>Skills you can explore</strong><small>Credit-powered learning</small></span><b>View</b></div></div><div className="showcase-orb" /></article>
            <article className="showcase-card sessions-showcase" data-tilt-card><div className="showcase-text"><span className="showcase-index">02 / YOUR SESSIONS</span><h3>Good plans<br />have a place to land.</h3><p>Keep upcoming exchanges, notes, and your next steps all in one calm corner.</p><Link href="/sessions" className="showcase-link">See your sessions <ArrowUpRight size={15} /></Link></div><div className="sessions-mockup"><div className="session-mock-date"><strong>THU</strong><span>18</span><small>DECEMBER</small></div><div className="session-mock-body"><span className="mock-pill">UP NEXT</span><strong>UI/UX design foundations</strong><small>with Nina Park · 45 minutes</small><span className="mock-session-divider" /><span className="mock-session-bottom"><CalendarClock size={14} /> Tomorrow, 10:30 AM <ArrowRight size={14} /></span></div></div><div className="showcase-orb showcase-orb-orange" /></article>
          </ScrollReveal>
          <ScrollReveal className="feature-ribbon" delay={0.08}><div data-tilt-card><span className="ribbon-icon"><WalletCards size={19} /></span><span><strong>Credits, not cash</strong><small>Skills are the real exchange rate.</small></span></div><div data-tilt-card><span className="ribbon-icon"><CalendarClock size={19} /></span><span><strong>Simple sessions</strong><small>Book a time. Bring your curiosity.</small></span></div><div data-tilt-card><span className="ribbon-icon"><HeartHandshake size={19} /></span><span><strong>People first</strong><small>Real knowledge, shared generously.</small></span></div></ScrollReveal>
        </div>
      </section>

      <section className="final-cta-section"><div className="cta-sun" aria-hidden="true" /><ScrollReveal className="final-cta-content"><span className="eyebrow eyebrow-dark">SOMETHING GOOD STARTS HERE</span><h2>Your next skill is<br />one exchange away<span>.</span></h2><p>Discover something new. Share something valuable.<br />Grow together.</p><Link href="/explore" className="button button-dark button-large" data-magnetic>Start exploring <ArrowRight size={18} /></Link><div className="cta-note"><Sparkles size={14} /> No money. Just good exchanges.</div></ScrollReveal></section>

      <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><a className="brand-lockup footer-brand-lockup" href="/"><svg className="brand-mark" viewBox="0 0 42 42" aria-hidden="true"><path d="M29.7 11.8A13.7 13.7 0 0 0 8.1 21" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round"/><path d="m28.1 5.9 3.3 6.7-7.4 1.1M12.3 30.3A13.7 13.7 0 0 0 33.9 21" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"/><path d="m13.9 36.1-3.3-6.7 7.4-1.1" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"/></svg><span>Skill<span>Swap</span></span></a><p>A little knowledge goes a long way.<br />Especially when it’s shared.</p></div><div className="footer-links"><div><span>EXPLORE</span><Link href="/explore">Skills marketplace</Link><a href="#how-it-works">How it works</a><a href="#about">Why SkillSwap</a></div><div><span>YOUR SPACE</span><Link href="/wallet">Credit wallet</Link><Link href="/sessions">My sessions</Link><Link href="/mentor-desk">Mentor desk</Link></div></div></div><div className="footer-bottom"><span>© 2026 SkillSwap · A demo built for curious minds.</span><span>Made for the love of learning <span className="footer-heart">♥</span></span></div></footer>
    </main>
  );
}
