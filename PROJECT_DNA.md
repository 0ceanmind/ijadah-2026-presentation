# Project DNA: Ijadah 2026, The Live Board

## The default we refused

What a typical agent builds for "interactive achievements presentation": a dark slide deck with a purple-blue gradient, glass cards of icon plus heading plus text, big animated counters, a generic timeline, and evidence in a modal gallery. It could belong to anyone.

## Concepts explored (scored 1 to 10)

| Concept | Philosophy | Interaction | Orig. | Value | Diff. | Feas. | Usab. | Long-term |
|---|---|---|---|---|---|---|---|---|
| **Live circuit board** (chosen) | The year as a working circuit designed by an electronics engineer | Advancing sends current along traces; pads light; evidence is probed at test points | 9 | 9 | 9 | 7 | 8 | 8 |
| Evidence dossier | The year as a catalogued archive file | Files lift off a light table | 7 | 8 | 6 | 9 | 9 | 7 |
| Workshop blueprint | The year as a building plan of the workshop | Fly into zones of an isometric workshop | 8 | 6 | 8 | 5 | 6 | 6 |
| Signal channels | Each goal is an oscilloscope channel; achievements are pulses | Scrub a waveform timeline | 8 | 5 | 8 | 7 | 5 | 5 |
| Clean premium deck | Conventional polished slides | Next / previous | 4 | 8 | 3 | 10 | 9 | 5 |

Cross-domain inspiration: PCB manufacturing (white solder mask, ENIG gold pads, silkscreen reference designators, test points), metro maps (one coloured line per goal, stations as stops), museum exhibit labels (object, provenance, date beside every artifact).

The user approved **Live circuit board** on 2026-12-02.

## Product philosophy

An electronics engineer's year, presented in her own material. The board is not decoration: it is the navigation. Goals are integrated circuits, achievements are pads on that goal's net, evidence items are test points. The presenter's progress is literally current flowing through the board.

## Target user identity

Formal evaluators of the Ijadah system at Shinas Vocational College, watching a projector in a lit meeting room, then checking evidence from a link. They need legibility, order, and proof; they reward clarity over spectacle.

## Creative direction

A white solder-mask circuit board seen under daylight: clean, precise, technical, warm through gold pads and the college's own four logo colours. Formal enough for an evaluation committee, unmistakably an engineer's work.

## Signature features

1. **Current pulse navigation**: every forward step sends a glowing pulse along the goal's trace to the next pad, which lights and reveals its achievement.
2. **3D board assembly**: the opening builds the board in 3D, step by step (substrate, traces, chips, pads), then the camera settles top-down into the 2D board map.
3. **Probe panel**: evidence opens as a test point being probed: a panel docks from the pad with the photo, video, document or simulator inside, labelled like a test-point tag (TP, date, achievement link).
4. **Native remakes**: the "Computer Memory" deck and the JFET document are rebuilt as interactive viewers on the same board language (animated memory hierarchy, transfer flow, classification tree, comparison tables; JFET formula sheets with an interactive Shockley transfer curve).
5. **Live Logisim**: the real Logisim simulator embedded, plus the evidence circuit redrawn as SVG with step-by-step logic propagation.

## Interaction principles

- Presenter-paced: arrow keys, space, clicker, swipe. Steps first, then slides.
- Every element visible by default once revealed; motion never hides content permanently.
- Board map always reachable (key `M` or the chip index) to jump anywhere.
- Language toggle flips direction (RTL/LTR) and mirrors the board.
- Reduced-motion users get instant states with no pulses.

## Visual language

- Ground: white solder mask (cool, slightly green-tinted white) with a faint copper ground-pour hatch.
- Traces: copper, routed at 45 degrees. Pads: ENIG gold.
- Goal nets in the college logo colours: Goal 1 green, Goal 2 blue, Goal 3 red, administrative work brown.
- Silkscreen ink near-black for text; reference designators (U1, TP3) as small silkscreen labels.
- Type: Alexandria (display, Arabic and Latin), Readex Pro (body, Arabic and Latin), Martian Mono only for reference designators and measurements.

## Architectural principles

- One slide engine, data-driven: slide content lives in typed bilingual data files; components render it.
- Static build, no backend. Media pre-encoded (H.264 faststart MP4 with posters, WebP stills, full-resolution originals for zoom).
- Heavy pieces (3D, remakes, Logisim iframe) load lazily.

## Patterns to avoid

Gradients and glass as decoration, neon on black, emoji, em dashes, eyebrow labels above headings, icon-tile card grids, hero metrics, overlapping elements, English printed beside Arabic headings, invented statistics, invented "after" photos.

## Differentiation strategy

Anyone can animate slides. This deck is differentiated by making the medium of the presenter's specialty the structure of the story, so the evaluator remembers "her year was a circuit board that lit up", and by putting every proof one click from its claim.
