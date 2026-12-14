import { describe, expect, it } from "vitest";
import {
  cancelSession,
  completeSession,
  createInitialState,
  reserveSession,
  SkillSwapRuleError,
  type SkillSwapState,
} from "@/lib/skillswap";

const fixedNow = new Date("2026-12-14T12:00:00.000Z");
const python = (state: SkillSwapState) => state.offers.find((offer) => offer.id === "skill-python")!;

function withCurrentMember(state: SkillSwapState, currentMemberId: SkillSwapState["currentMemberId"]): SkillSwapState {
  return { ...state, currentMemberId };
}

describe("SkillSwap demo credit rules", () => {
  it("debits the learner and reserves exactly the chosen slot on booking", () => {
    const initial = createInitialState(fixedNow);
    const slot = python(initial).availableSlots[0];
    const booked = reserveSession(initial, "skill-python", slot, "session-a", fixedNow);
    expect(booked.members.find((member) => member.id === "maya")?.credits).toBe(9);
    expect(python(booked).availableSlots).not.toContain(slot);
    expect(booked.sessions[0]).toMatchObject({ learnerId: "maya", mentorId: "alex", cost: 3, status: "upcoming" });
    expect(booked.activity[0]).toMatchObject({ memberId: "maya", kind: "spent", amount: 3 });
  });

  it("rejects a self-booking, a taken slot, and an insufficient balance", () => {
    const initial = createInitialState(fixedNow);
    const ownGraphicSlot = initial.offers.find((offer) => offer.id === "skill-graphic")!.availableSlots[0];
    expect(() => reserveSession(initial, "skill-graphic", ownGraphicSlot, "session-self", fixedNow)).toThrow(SkillSwapRuleError);
    const pythonSlot = python(initial).availableSlots[0];
    const booked = reserveSession(initial, "skill-python", pythonSlot, "session-a", fixedNow);
    expect(() => reserveSession(booked, "skill-python", pythonSlot, "session-b", fixedNow)).toThrow(/taken/);
    const lowBalance = { ...initial, members: initial.members.map((member) => member.id === "maya" ? { ...member, credits: 1 } : member) };
    expect(() => reserveSession(lowBalance, "skill-python", pythonSlot, "session-c", fixedNow)).toThrow(/more credits/);
  });

  it("cancels an upcoming booking, refunds the learner, restores the slot, and logs it", () => {
    const initial = createInitialState(fixedNow);
    const slot = python(initial).availableSlots[0];
    const booked = reserveSession(initial, "skill-python", slot, "session-a", fixedNow);
    const refunded = cancelSession(booked, "session-a", fixedNow);
    expect(refunded.members.find((member) => member.id === "maya")?.credits).toBe(12);
    expect(python(refunded).availableSlots).toContain(slot);
    expect(refunded.sessions[0].status).toBe("cancelled");
    expect(refunded.activity[0]).toMatchObject({ memberId: "maya", kind: "refund", amount: 3 });
    expect(() => cancelSession(refunded, "session-a", fixedNow)).toThrow(/upcoming/);
  });

  it("blocks cancellation after a session has started", () => {
    const initial = createInitialState(fixedNow);
    const slot = python(initial).availableSlots[0];
    const booked = reserveSession(initial, "skill-python", slot, "session-a", fixedNow);
    expect(() => cancelSession(booked, "session-a", new Date(slot))).toThrow(/already started/);
  });

  it("pays credits to the mentor exactly once when the mentor completes a session", () => {
    const initial = createInitialState(fixedNow);
    const slot = python(initial).availableSlots[0];
    const booked = reserveSession(initial, "skill-python", slot, "session-a", fixedNow);
    const asLearner = withCurrentMember(booked, "maya");
    expect(() => completeSession(asLearner, "session-a", fixedNow)).toThrow(/mentor's demo profile/);
    const asMentor = withCurrentMember(booked, "alex");
    const completed = completeSession(asMentor, "session-a", fixedNow);
    expect(completed.members.find((member) => member.id === "alex")?.credits).toBe(13);
    expect(completed.sessions[0].status).toBe("completed");
    expect(completed.activity[0]).toMatchObject({ memberId: "alex", kind: "earned", amount: 3 });
    expect(() => completeSession(completed, "session-a", fixedNow)).toThrow(/upcoming/);
  });
});
