import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { SkillSwapProvider } from "./components/SkillSwapProvider";
import SiteHeader from "./components/SiteHeader";
import NotFound from "./pages/NotFound";
import { Route, Switch, useLocation } from "wouter";

const Home = lazy(() => import("./pages/Home"));
const Explore = lazy(() => import("./pages/Explore"));
const MemberArea = lazy(() => import("./pages/MemberArea"));

function AppFrame() {
  const [path] = useLocation();
  const memberRoute = path === "/wallet" || path === "/sessions" || path === "/mentor-desk";

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    let activeCard: HTMLElement | null = null;
    let activeMagnet: HTMLElement | null = null;
    const resetCard = (element: HTMLElement | null) => {
      if (!element) return;
      element.style.setProperty("--tilt-x", "0deg");
      element.style.setProperty("--tilt-y", "0deg");
      element.style.setProperty("--tilt-lift", "0px");
    };
    const resetMagnet = (element: HTMLElement | null) => {
      if (element) element.style.translate = "";
    };
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const origin = event.target instanceof Element ? event.target : null;
      const card = origin?.closest<HTMLElement>("[data-tilt-card], .workspace-session-card, .incoming-card, .workspace-balance, .mentor-stats > div, .tilt-card") ?? null;
      const magnet = origin?.closest<HTMLElement>("[data-magnetic]") ?? null;

      if (card !== activeCard) resetCard(activeCard);
      if (magnet !== activeMagnet) resetMagnet(activeMagnet);
      activeCard = card;
      activeMagnet = magnet;

      if (card) {
        const rect = card.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
        card.style.setProperty("--tilt-x", `${(-y * 5).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${(x * 5).toFixed(2)}deg`);
        card.style.setProperty("--tilt-lift", "-4px");
      }
      if (magnet) {
        const rect = magnet.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
        magnet.style.translate = `${(x * 5).toFixed(2)}px ${(y * 4).toFixed(2)}px`;
      }
    };
    const handleOut = (event: PointerEvent) => {
      const next = event.relatedTarget instanceof Node ? event.relatedTarget : null;
      if (activeCard && !activeCard.contains(next)) {
        resetCard(activeCard);
        activeCard = null;
      }
      if (activeMagnet && !activeMagnet.contains(next)) {
        resetMagnet(activeMagnet);
        activeMagnet = null;
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerout", handleOut, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerout", handleOut);
      resetCard(activeCard);
      resetMagnet(activeMagnet);
    };
  }, []);

  return (
    <div className="site-frame">
      <SiteHeader />
      <Suspense fallback={<div role="status" style={{ minHeight: "65vh", display: "grid", placeItems: "center", color: "#77716c" }}>Opening your space…</div>}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/explore" component={Explore} />
          <Route path="/wallet" component={() => <MemberArea view="wallet" />} />
          <Route path="/sessions" component={() => <MemberArea view="sessions" />} />
          <Route path="/mentor-desk" component={() => <MemberArea view="mentor" />} />
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
      {memberRoute && <footer className="workspace-footer"><span>SkillSwap demo · Your time is your currency.</span><button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top ↑</button></footer>}
      <Toaster position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TooltipProvider>
        <SkillSwapProvider>
          <AppFrame />
        </SkillSwapProvider>
      </TooltipProvider>
    </ErrorBoundary>
  );
}
