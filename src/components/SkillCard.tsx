import { ArrowUpRight, CalendarDays, Clock3, Coins, Code2, Languages, Megaphone, Palette, Star, Video } from "lucide-react";
import type { SkillOffer } from "@/lib/skillswap";

const categoryIcon = {
  code: Code2,
  design: Palette,
  video: Video,
  language: Languages,
  marketing: Megaphone,
  art: Palette,
};

interface SkillCardProps {
  key?: string;
  offer: SkillOffer;
  currentMemberId: string;
  onBook?: (offer: SkillOffer) => void;
  compact?: boolean;
}

export default function SkillCard({ offer, currentMemberId, onBook, compact = false }: SkillCardProps) {
  const Icon = categoryIcon[offer.icon];
  const isOwnOffer = offer.mentorId === currentMemberId;
  return (
    <article className={`skill-card tone-${offer.tone} ${compact ? "skill-card-compact" : ""}`} data-tilt-card>
      <div className="skill-card-topline">
        <span className="skill-icon-tile"><Icon size={22} strokeWidth={1.8} /></span>
        <span className="skill-level">{offer.level}</span>
      </div>
      <p className="skill-category">{offer.category}</p>
      <h3>{offer.title}</h3>
      <div className="mentor-line">
        <span className={`avatar avatar-small tone-${offer.tone}`}>{offer.initials}</span>
        <span className="mentor-meta"><strong>{offer.mentorName}</strong><span>{offer.mentorRole}</span></span>
        <span className="rating"><Star size={13} fill="currentColor" /> {offer.rating ? offer.rating.toFixed(1) : "New"}</span>
      </div>
      <p className="skill-description">{offer.description}</p>
      <div className="skill-metrics">
        <span><Clock3 size={14} />{offer.duration} min</span>
        <span><CalendarDays size={14} />{offer.availableSlots.length} slots</span>
        <span className="skill-cost"><Coins size={14} />{offer.cost} credits</span>
      </div>
      {onBook && <button className="button button-outline skill-book-button" type="button" disabled={isOwnOffer} onClick={() => onBook(offer)}>
        {isOwnOffer ? "Your offer" : "Book a session"}<ArrowUpRight size={16} />
      </button>}
    </article>
  );
}
