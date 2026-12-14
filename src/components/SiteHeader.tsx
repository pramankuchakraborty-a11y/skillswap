import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, Coins, Menu, X } from "lucide-react";
import { useSkillSwap } from "@/components/SkillSwapProvider";

function Brand() {
  return (
    <div className="brand-area">
      <Link href="/" className="brand-lockup" aria-label="SkillSwap home">
        <svg className="brand-mark" viewBox="0 0 42 42" aria-hidden="true">
          <path d="M29.7 11.8A13.7 13.7 0 0 0 8.1 21" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
          <path d="m28.1 5.9 3.3 6.7-7.4 1.1M12.3 30.3A13.7 13.7 0 0 0 33.9 21" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m13.9 36.1-3.3-6.7 7.4-1.1" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Skill<span>Swap</span></span>
      </Link>
      <span className="brand-identity" aria-label="roll-2601010062, name-pramanku">
        <span>roll-2601010062</span>
        <span>name-pramanku</span>
      </span>
    </div>
  );
}

export default function SiteHeader() {
  const { currentMember } = useSkillSwap();
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHome = path === "/";
  const close = () => setOpen(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="header-inner">
        <Brand />
        <button className="mobile-menu-toggle" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav id="main-navigation" className={`main-nav ${open ? "is-open" : ""}`} aria-label="Main navigation">
          <Link href="/" onClick={close} className={isHome ? "nav-link is-active" : "nav-link"}>Home</Link>
          <Link href="/explore" onClick={close} className={path === "/explore" ? "nav-link is-active" : "nav-link"}>Explore skills</Link>
          <a href={isHome ? "#how-it-works" : "/#how-it-works"} onClick={close} className="nav-link">How it works</a>
          <a href={isHome ? "#about" : "/#about"} onClick={close} className="nav-link">About</a>
          <div className="mobile-member-controls">
            <Link href="/wallet" onClick={close} className="credit-pill"><Coins size={15} /> {currentMember.credits} credits</Link>
            <MemberPicker />
          </div>
          <Link href="/explore" onClick={close} className="button button-dark nav-cta" data-magnetic>Explore platform <span>↗</span></Link>
        </nav>
        <div className="header-account">
          <Link href="/wallet" className="credit-pill" aria-label={`${currentMember.credits} credits, open wallet`}><Coins size={15} /><span>{currentMember.credits}</span><span className="credit-word">credits</span></Link>
          <MemberPicker />
        </div>
      </div>
    </header>
  );
}

function MemberPicker() {
  const { state, currentMember, switchMember } = useSkillSwap();
  return (
    <label className="member-picker" aria-label="Switch demo member">
      <span className={`avatar avatar-small tone-${currentMember.tone}`}>{currentMember.initials}</span>
      <select value={currentMember.id} onChange={(event) => switchMember(event.target.value as typeof currentMember.id)} aria-label="Switch demo member">
        {state.members.map((member) => <option value={member.id} key={member.id}>{member.name} · demo</option>)}
      </select>
      <ChevronDown size={14} aria-hidden="true" />
    </label>
  );
}
