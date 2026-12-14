import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  addOffer as addOfferTransition,
  cancelSession as cancelSessionTransition,
  completeSession as completeSessionTransition,
  createInitialState,
  getMember,
  loadSavedState,
  reserveSession,
  STORAGE_KEY,
  type MemberId,
  type NewOfferInput,
  type SkillSwapState,
} from "@/lib/skillswap";

interface SkillSwapContextValue {
  state: SkillSwapState;
  currentMember: SkillSwapState["members"][number];
  switchMember: (id: MemberId) => void;
  book: (offerId: string, scheduledAt: string) => void;
  cancel: (sessionId: string) => void;
  complete: (sessionId: string) => void;
  addOffer: (input: NewOfferInput) => void;
  resetDemo: () => void;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

export function SkillSwapProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SkillSwapState>(() => loadSavedState());
  const stateRef = useRef(state);
  const commit = (transition: (current: SkillSwapState) => SkillSwapState) => {
    const next = transition(stateRef.current);
    stateRef.current = next;
    setState(next);
  };

  useEffect(() => {
    stateRef.current = state;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The app remains usable in memory when browser storage is unavailable.
    }
  }, [state]);

  const value = useMemo<SkillSwapContextValue>(() => ({
    state,
    currentMember: getMember(state, state.currentMemberId),
    switchMember: (id) => commit((current) => ({ ...current, currentMemberId: id })),
    book: (offerId, scheduledAt) => commit((current) => reserveSession(current, offerId, scheduledAt)),
    cancel: (sessionId) => commit((current) => cancelSessionTransition(current, sessionId)),
    complete: (sessionId) => commit((current) => completeSessionTransition(current, sessionId)),
    addOffer: (input) => commit((current) => addOfferTransition(current, input)),
    resetDemo: () => commit(() => createInitialState()),
  }), [state]);

  return <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>;
}

export function useSkillSwap() {
  const context = useContext(SkillSwapContext);
  if (!context) throw new Error("useSkillSwap must be used inside SkillSwapProvider");
  return context;
}
