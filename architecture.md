# SkillSwap — Architecture & Design

SkillSwap is a static React/Vite website with client-side localStorage persistence. It uses Wouter for relative routes and a shared SkillSwap context for members, offers, bookings, balances, and activity. The permanent site intentionally keeps the demo self-contained: no accounts, server synchronization, or payment processing are implied.

The home hero also includes a lazy-loaded Three.js cinematic layer. It renders translucent coral and peach TubeGeometry ribbons, glass spheres, and a small credit coin behind the existing editorial composition. The scene uses capped pixel ratio, reduced object count on compact screens, IntersectionObserver pausing, reduced-motion support, smooth pointer parallax on fine pointers, and gentle scroll response. It is decorative only and never owns content or navigation.

## Design

- **Design movement:** Warm editorial product design — a contemporary learning journal meeting a humane marketplace.
- **Core principles:** Editorial typography, generous whitespace, product UI as the visual story, and direct credit math.
- **Color philosophy:** Warm ivory and cream make the site feel tactile and inviting; charcoal anchors trust; coral marks growth and exchange.
- **Layout paradigm:** Asymmetric hero compositions and alternating full-bleed bands, with marketplace grids and calm workspace panels.
- **Signature elements:** Reciprocal exchange-loop mark, layered session cards, and tiny coral credit/transaction motifs.
- **Interaction philosophy:** Plain-language actions show duration, cost, time, and resulting balance before confirmation.
- **Animation:** Restrained Framer Motion reveals, tactile hover lift, and opt-in mouse tilt; reduced-motion preferences are respected.
- **Typography system:** Manrope and DM Sans for interface text, with Instrument Serif as a selective editorial accent.
- **Brand essence:** A welcoming exchange for curious people who share useful skills without money getting in the way; generous, capable, optimistic.
- **Brand voice:** Human, confident, and plainspoken. “Your skills. Their knowledge.” / “A little knowledge goes a long way.”
- **Wordmark & logo:** A custom reciprocal loop SVG paired with the SkillSwap wordmark.
- **Signature brand color:** Coral orange `#F16B4E`.
