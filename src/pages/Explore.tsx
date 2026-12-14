import { lazy, Suspense, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarDays, Check, Clock3, Coins, Search, Sparkles, Star, X } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import SkillCard from "@/components/SkillCard";
import ScrollReveal from "@/components/ScrollReveal";
import { useSkillSwap } from "@/components/SkillSwapProvider";
import { displayDate, type SkillCategory, type SkillOffer } from "@/lib/skillswap";
import { useDialogFocus } from "@/lib/useDialogFocus";

const ExploreCinematicScene = lazy(() => import("@/components/ExploreCinematicScene"));

const categories: Array<"All skills" | SkillCategory> = ["All skills", "Programming", "Design", "Video & media", "Languages", "Marketing"];

export default function Explore() {
  const { state, currentMember, book } = useSkillSwap();
  const [category, setCategory] = useState<(typeof categories)[number]>("All skills");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SkillOffer | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();
  const filtered = useMemo(() => state.offers.filter((offer) => {
    const categoryMatch = category === "All skills" || offer.category === category;
    const needle = query.trim().toLowerCase();
    const textMatch = !needle || [offer.title, offer.category, offer.mentorName, offer.description].some((text) => text.toLowerCase().includes(needle));
    return categoryMatch && textMatch;
  }), [state.offers, category, query]);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <main className="explore-page">
      <Suspense fallback={null}><ExploreCinematicScene /></Suspense>
      <div className="explore-intro section-cream">
        <div className="explore-intro-inner">
          <ScrollReveal className="explore-heading-copy"><div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT SKILL IS OUT THERE</div><h1>Curiosity looks<br />good on <em>you.</em></h1><p>Find a generous human, choose a time, and learn something you’ll use.</p></ScrollReveal>
          <ScrollReveal className="explore-hero-note" delay={0.08}><span className="note-flower">✳</span><span><strong>Six good places to begin.</strong><small>More skills. More perspectives.<br />A little more capable every day.</small></span></ScrollReveal>
        </div>
      </div>
      <div className="explore-content section-ivory">
        <ScrollReveal className="explore-toolbar"><div className="category-filters" role="group" aria-label="Filter by skill category">{categories.map((item) => <button key={item} type="button" className={`filter-chip ${category === item ? "is-selected" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="search-field"><Search size={17} /><input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “design” or a mentor name" aria-label="Search skills" /><kbd>⌘ K</kbd></label></ScrollReveal>
        <div className="results-row"><span><strong>{filtered.length}</strong> {filtered.length === 1 ? "skill" : "skills"} to explore</span><span className="demo-note"><span className="live-dot" /> DEMO LISTINGS</span></div>
        {filtered.length ? <motion.div layout className="marketplace-grid">{filtered.map((offer, index) => <motion.div layout key={offer.id} initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, delay: Math.min(index * .035, .25) }}><SkillCard offer={offer} currentMemberId={currentMember.id} onBook={setSelected} /></motion.div>)}</motion.div> : <div className="empty-search"><span className="empty-icon"><Search size={21} /></span><h2>No skills found just yet.</h2><p>Try another word or browse all categories.</p><button className="button button-dark" onClick={() => { setQuery(""); setCategory("All skills"); }}>Show every skill <ArrowRight size={16} /></button></div>}
        <div className="marketplace-bottom-note"><Sparkles size={15} /><span>See a skill you want to share? <Link href="/mentor-desk">Offer your own</Link> and keep the exchange going.</span></div>
      </div>
      <AnimatePresence>{selected && <BookingDialog offer={selected} onClose={() => setSelected(null)} onBook={book} credits={currentMember.credits} />}</AnimatePresence>
    </main>
  );
}

function BookingDialog({ offer, onClose, onBook, credits }: { offer: SkillOffer; onClose: () => void; onBook: (offerId: string, slot: string) => void; credits: number }) {
  const [slot, setSlot] = useState(offer.availableSlots[0] ?? "");
  const [confirmed, setConfirmed] = useState(false);
  const reduceMotion = useReducedMotion();
  const dialogRef = useDialogFocus();
  useEffect(() => { setSlot(offer.availableSlots[0] ?? ""); setConfirmed(false); }, [offer.id, offer.availableSlots]);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!slot || credits < offer.cost) return;
    try {
      onBook(offer.id, slot);
      setConfirmed(true);
      toast.success(`${offer.title} is in your sessions.`, { description: `${offer.cost} credits reserved · ${displayDate(slot)}` });
      window.setTimeout(onClose, 750);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "This session could not be booked.");
    }
  }

  return <motion.div className="dialog-backdrop" role="presentation" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }} transition={{ duration: 0.2 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.section ref={dialogRef} className="booking-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-title" initial={reduceMotion ? false : { opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: .985 }} transition={{ duration: 0.22, ease: "easeOut" }}>
      <button className="dialog-close" type="button" onClick={onClose} aria-label="Close booking"><X size={18} /></button>
      <span className="dialog-eyebrow">A LITTLE TIME, A LOT OF POSSIBILITY</span><h2 id="booking-title">Book a skill session.</h2>
      <div className="booking-offer-summary"><span className={`avatar avatar-medium tone-${offer.tone}`}>{offer.initials}</span><div><strong>{offer.title}</strong><small>with {offer.mentorName} · {offer.duration} minutes</small></div><span className="dialog-cost"><Coins size={15} />{offer.cost}</span></div>
      <form onSubmit={submit}>
        <fieldset className="slot-picker"><legend>Choose a time</legend>{offer.availableSlots.length ? offer.availableSlots.map((available) => <label key={available} className={`slot-choice ${slot === available ? "is-picked" : ""}`}><input type="radio" name="session-slot" value={available} checked={slot === available} onChange={() => setSlot(available)} /><span className="slot-radio" /> <CalendarDays size={16} /><span>{displayDate(available)}</span>{slot === available && <Check size={16} className="slot-check" />}</label>) : <p className="no-slots">No times are open at the moment. Check back soon.</p>}</fieldset>
        <div className="booking-balance"><span><span className="balance-icon"><Coins size={16} /></span>Your balance <small>{credits} credits available</small></span><strong>{credits} <span>→</span> {Math.max(0, credits - offer.cost)}</strong></div>
        {credits < offer.cost && <p className="insufficient-note">You need {offer.cost - credits} more credits to book this session. Switch demo members or share a skill to earn credits.</p>}
        <p className="booking-policy">Credits are held when you book. Cancel before the session starts for a full refund. Your mentor receives credits after the session is marked complete.</p>
        <button className="button button-coral button-wide" type="submit" disabled={!slot || credits < offer.cost || confirmed}>{confirmed ? <motion.span key="booking-confirmed" initial={reduceMotion ? false : { opacity: 0, scale: .88 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .18 }}>Booked <Check size={17} /></motion.span> : <>Confirm booking · {offer.cost} credits <ArrowRight size={16} /></>}</button>
      </form>
    </motion.section>
  </motion.div>;
}
