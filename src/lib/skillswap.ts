export type MemberId = "maya" | "alex" | "nina" | "mateo" | "sam" | "jordan";
export type SkillCategory =
  | "Programming"
  | "Design"
  | "Video & media"
  | "Languages"
  | "Marketing";
export type SessionStatus = "upcoming" | "completed" | "cancelled";
export type ActivityKind = "welcome" | "spent" | "earned" | "refund";

export interface DemoMember {
  id: MemberId;
  name: string;
  initials: string;
  role: string;
  focus: string;
  credits: number;
  tone: string;
}

export interface SkillOffer {
  id: string;
  title: string;
  category: SkillCategory;
  mentorId: MemberId;
  mentorName: string;
  mentorRole: string;
  initials: string;
  rating: number;
  duration: number;
  cost: number;
  level: string;
  description: string;
  icon: "code" | "design" | "video" | "language" | "marketing" | "art";
  tone: string;
  availableSlots: string[];
}

export interface SkillSession {
  id: string;
  offerId: string;
  title: string;
  learnerId: MemberId;
  mentorId: MemberId;
  scheduledAt: string;
  duration: number;
  cost: number;
  status: SessionStatus;
}

export interface CreditActivity {
  id: string;
  memberId: MemberId;
  sessionId?: string;
  kind: ActivityKind;
  amount: number;
  detail: string;
  createdAt: string;
}

export interface SkillSwapState {
  version: 1;
  currentMemberId: MemberId;
  members: DemoMember[];
  offers: SkillOffer[];
  sessions: SkillSession[];
  activity: CreditActivity[];
}

export class SkillSwapRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SkillSwapRuleError";
  }
}

export const STORAGE_KEY = "skillswap-demo-v1";

function makeId(prefix: string) {
  const uuid = globalThis.crypto?.randomUUID?.();
  return `${prefix}-${uuid ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`}`;
}

function futureSlot(now: Date, days: number, hour: number, minute = 0) {
  const slot = new Date(now);
  slot.setDate(slot.getDate() + days);
  slot.setHours(hour, minute, 0, 0);
  return slot.toISOString();
}

function seededSlots(now: Date, offset = 0) {
  return [
    futureSlot(now, 1 + offset, 16, 0),
    futureSlot(now, 2 + offset, 10, 30),
    futureSlot(now, 4 + offset, 14, 0),
  ];
}

export function createInitialState(now = new Date()): SkillSwapState {
  const members: DemoMember[] = [
    { id: "maya", name: "Maya Chen", initials: "MC", role: "Curious learner", focus: "Product & design", credits: 12, tone: "coral" },
    { id: "alex", name: "Alex Morgan", initials: "AM", role: "Python mentor", focus: "Code & coffee", credits: 10, tone: "olive" },
    { id: "nina", name: "Nina Park", initials: "NP", role: "Product designer", focus: "Design systems", credits: 8, tone: "lilac" },
    { id: "mateo", name: "Mateo Silva", initials: "MS", role: "Video storyteller", focus: "Film & editing", credits: 11, tone: "blue" },
    { id: "sam", name: "Sam Rivera", initials: "SR", role: "Language coach", focus: "Words & culture", credits: 9, tone: "gold" },
    { id: "jordan", name: "Jordan Lee", initials: "JL", role: "Growth strategist", focus: "Small business", credits: 7, tone: "green" },
  ];
  const mentor = (id: MemberId) => members.find((member) => member.id === id)!;
  const offers: SkillOffer[] = [
    {
      id: "skill-python", title: "Python for beginners", category: "Programming", mentorId: "alex", mentorName: mentor("alex").name, mentorRole: mentor("alex").role, initials: mentor("alex").initials,
      rating: 4.9, duration: 60, cost: 3, level: "Beginner friendly", description: "Start with the building blocks, write your first useful script, and leave knowing what to learn next.", icon: "code", tone: "peach", availableSlots: seededSlots(now, 0),
    },
    {
      id: "skill-ux", title: "UI/UX design foundations", category: "Design", mentorId: "nina", mentorName: mentor("nina").name, mentorRole: mentor("nina").role, initials: mentor("nina").initials,
      rating: 5.0, duration: 45, cost: 2, level: "All levels", description: "Turn a rough idea into a thoughtful flow with a practical introduction to user-first design.", icon: "design", tone: "sage", availableSlots: seededSlots(now, 1),
    },
    {
      id: "skill-video", title: "Video editing, made simple", category: "Video & media", mentorId: "mateo", mentorName: mentor("mateo").name, mentorRole: mentor("mateo").role, initials: mentor("mateo").initials,
      rating: 4.9, duration: 60, cost: 3, level: "Beginner friendly", description: "Find the story in your footage and learn a clean editing workflow from first cut to final export.", icon: "video", tone: "lavender", availableSlots: seededSlots(now, 2),
    },
    {
      id: "skill-english", title: "English speaking practice", category: "Languages", mentorId: "sam", mentorName: mentor("sam").name, mentorRole: mentor("sam").role, initials: mentor("sam").initials,
      rating: 4.8, duration: 30, cost: 2, level: "Conversation", description: "A relaxed, real-world conversation session to build fluency, confidence, and natural phrasing.", icon: "language", tone: "butter", availableSlots: seededSlots(now, 0),
    },
    {
      id: "skill-marketing", title: "Digital marketing essentials", category: "Marketing", mentorId: "jordan", mentorName: mentor("jordan").name, mentorRole: mentor("jordan").role, initials: mentor("jordan").initials,
      rating: 4.9, duration: 60, cost: 3, level: "Practical workshop", description: "Build a clear, achievable plan to help the right people find your work online.", icon: "marketing", tone: "sky", availableSlots: seededSlots(now, 1),
    },
    {
      id: "skill-graphic", title: "Graphic design essentials", category: "Design", mentorId: "maya", mentorName: mentor("maya").name, mentorRole: mentor("maya").role, initials: mentor("maya").initials,
      rating: 4.8, duration: 45, cost: 2, level: "All levels", description: "Make everyday graphics feel more intentional with a few durable principles of layout and type.", icon: "art", tone: "rose", availableSlots: seededSlots(now, 2),
    },
  ];
  const activity = members.map((member, index) => ({
    id: `welcome-${member.id}`,
    memberId: member.id,
    kind: "welcome" as const,
    amount: member.credits,
    detail: "Welcome credits",
    createdAt: new Date(now.getTime() - index * 60_000).toISOString(),
  }));
  return { version: 1, currentMemberId: "maya", members, offers, sessions: [], activity };
}

export function loadSavedState(): SkillSwapState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (
      parsed?.version === 1 && Array.isArray(parsed.members) && Array.isArray(parsed.offers) &&
      Array.isArray(parsed.sessions) && Array.isArray(parsed.activity) &&
      parsed.members.some((member) => member.id === parsed.currentMemberId)
    ) return parsed;
  } catch {
    // Browsers can disable storage or contain an old/corrupt demo value.
  }
  return createInitialState();
}

export function getMember(state: SkillSwapState, id: MemberId) {
  return state.members.find((member) => member.id === id)!;
}

export function reserveSession(state: SkillSwapState, offerId: string, scheduledAt: string, sessionId = makeId("session"), now = new Date()): SkillSwapState {
  const offer = state.offers.find((item) => item.id === offerId);
  const learner = getMember(state, state.currentMemberId);
  if (!offer) throw new SkillSwapRuleError("That skill is no longer available.");
  if (offer.mentorId === learner.id) throw new SkillSwapRuleError("You cannot book your own skill offer.");
  if (!offer.availableSlots.includes(scheduledAt)) throw new SkillSwapRuleError("That time was just taken. Please choose another slot.");
  if (new Date(scheduledAt).getTime() <= now.getTime()) throw new SkillSwapRuleError("Choose a future session time.");
  if (learner.credits < offer.cost) throw new SkillSwapRuleError("You need more credits for this session.");

  const session: SkillSession = {
    id: sessionId, offerId: offer.id, title: offer.title, learnerId: learner.id, mentorId: offer.mentorId,
    scheduledAt, duration: offer.duration, cost: offer.cost, status: "upcoming",
  };
  const nextMembers = state.members.map((member) => member.id === learner.id ? { ...member, credits: member.credits - offer.cost } : member);
  const nextOffers = state.offers.map((item) => item.id === offer.id
    ? { ...item, availableSlots: item.availableSlots.filter((slot) => slot !== scheduledAt) }
    : item);
  const activity: CreditActivity = {
    id: makeId("activity"), memberId: learner.id, sessionId, kind: "spent", amount: offer.cost,
    detail: `Session booked · ${offer.title}`, createdAt: now.toISOString(),
  };
  return { ...state, members: nextMembers, offers: nextOffers, sessions: [session, ...state.sessions], activity: [activity, ...state.activity] };
}

export function cancelSession(state: SkillSwapState, sessionId: string, now = new Date()): SkillSwapState {
  const session = state.sessions.find((item) => item.id === sessionId);
  if (!session || session.status !== "upcoming") throw new SkillSwapRuleError("Only an upcoming session can be cancelled.");
  if (session.learnerId !== state.currentMemberId && session.mentorId !== state.currentMemberId) throw new SkillSwapRuleError("Only a session participant can cancel this booking.");
  if (new Date(session.scheduledAt).getTime() <= now.getTime()) throw new SkillSwapRuleError("This session has already started.");
  const learner = getMember(state, session.learnerId);
  const offer = state.offers.find((item) => item.id === session.offerId);
  const activity: CreditActivity = {
    id: makeId("activity"), memberId: learner.id, sessionId, kind: "refund", amount: session.cost,
    detail: `Credits returned · ${session.title}`, createdAt: now.toISOString(),
  };
  return {
    ...state,
    members: state.members.map((member) => member.id === learner.id ? { ...member, credits: member.credits + session.cost } : member),
    offers: offer && !offer.availableSlots.includes(session.scheduledAt)
      ? state.offers.map((item) => item.id === offer.id ? { ...item, availableSlots: [...item.availableSlots, session.scheduledAt].sort() } : item)
      : state.offers,
    sessions: state.sessions.map((item) => item.id === session.id ? { ...item, status: "cancelled" } : item),
    activity: [activity, ...state.activity],
  };
}

export function completeSession(state: SkillSwapState, sessionId: string, now = new Date()): SkillSwapState {
  const session = state.sessions.find((item) => item.id === sessionId);
  if (!session || session.status !== "upcoming") throw new SkillSwapRuleError("Only an upcoming session can be completed.");
  if (session.mentorId !== state.currentMemberId) throw new SkillSwapRuleError("Switch to the mentor's demo profile to complete this session.");
  const mentor = getMember(state, session.mentorId);
  const activity: CreditActivity = {
    id: makeId("activity"), memberId: mentor.id, sessionId, kind: "earned", amount: session.cost,
    detail: `Session completed · ${session.title}`, createdAt: now.toISOString(),
  };
  return {
    ...state,
    members: state.members.map((member) => member.id === mentor.id ? { ...member, credits: member.credits + session.cost } : member),
    sessions: state.sessions.map((item) => item.id === session.id ? { ...item, status: "completed" } : item),
    activity: [activity, ...state.activity],
  };
}

export interface NewOfferInput {
  title: string;
  category: SkillCategory;
  description: string;
  duration: number;
  cost: number;
}

export function addOffer(state: SkillSwapState, input: NewOfferInput, offerId = makeId("skill"), now = new Date()): SkillSwapState {
  const title = input.title.trim();
  const description = input.description.trim();
  if (title.length < 4) throw new SkillSwapRuleError("Add a skill title of at least 4 characters.");
  if (!description) throw new SkillSwapRuleError("Add a short description so learners know what they will learn.");
  if (input.cost < 1 || input.cost > 10) throw new SkillSwapRuleError("Choose a cost between 1 and 10 credits.");
  const owner = getMember(state, state.currentMemberId);
  const offer: SkillOffer = {
    id: offerId, title, category: input.category, mentorId: owner.id, mentorName: owner.name,
    mentorRole: owner.role, initials: owner.initials, rating: 0, duration: input.duration, cost: input.cost,
    level: "New offer", description, icon: "art", tone: "peach", availableSlots: seededSlots(now, 1),
  };
  return { ...state, offers: [offer, ...state.offers] };
}

export function displayDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}
