---
name: Ijadah 2026 Achievements Board
description: A bilingual live presentation of a year's achievements and evidence, built as a working circuit board.
colors:
  solder-mask: "#f3f6f1"
  solder-mask-2: "#e8ede5"
  solder-mask-3: "#dbe2d6"
  mask-edge: "#c9d2c3"
  copper: "#b8743a"
  copper-dim: "#d7b190"
  enig-gold: "#d2a646"
  gold-deep: "#a97f22"
  gold-hi: "#f1d48a"
  silkscreen-ink: "#18201b"
  ink-2: "#3a453e"
  ink-3: "#5d6a61"
  ink-4: "#8a958d"
  ic-package: "#1d211f"
  ic-package-2: "#2b302d"
  pin-tin: "#c9ccc8"
  net-1-green: "#3f8f31"
  net-2-blue: "#1b7fb5"
  net-3-red: "#c41f27"
  net-4-brown: "#8a6239"
  net-1-soft: "#e3efdf"
  net-2-soft: "#dfecf4"
  net-3-soft: "#f6e1df"
  net-4-soft: "#efe6dc"
  video-black: "#101411"
typography:
  display:
    fontFamily: "Alexandria Variable, Readex Pro Variable, system-ui, sans-serif"
    fontSize: "62px"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Alexandria Variable, Readex Pro Variable, system-ui, sans-serif"
    fontSize: "42px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Alexandria Variable, Readex Pro Variable, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Readex Pro Variable, Alexandria Variable, system-ui, sans-serif"
    fontSize: "23px"
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: "Readex Pro Variable, Alexandria Variable, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Readex Pro Variable, Alexandria Variable, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.6
  designator:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 600
    letterSpacing: "0.02em"
    fontFeature: "\"tnum\" 1"
rounded:
  tag: "4px"
  chip: "6px"
  sm: "8px"
  frame: "12px"
  card: "16px"
  panel: "18px"
  stage: "22px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "14px"
  lg: "18px"
  xl: "24px"
  2xl: "28px"
  gutter: "64px"
components:
  button-start-pad:
    backgroundColor: "{colors.silkscreen-ink}"
    textColor: "{colors.solder-mask}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 26px 0 20px"
    height: "56px"
  button-solid:
    backgroundColor: "{colors.silkscreen-ink}"
    textColor: "{colors.solder-mask}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "40px"
  button-rail:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  button-rail-hover:
    backgroundColor: "{colors.solder-mask-2}"
    textColor: "{colors.silkscreen-ink}"
  button-nav:
    backgroundColor: "{colors.solder-mask}"
    textColor: "{colors.silkscreen-ink}"
    rounded: "{rounded.pill}"
    size: "44px"
  button-nav-next:
    backgroundColor: "{colors.silkscreen-ink}"
    textColor: "{colors.solder-mask}"
    rounded: "{rounded.pill}"
    size: "44px"
  test-point-link:
    textColor: "{colors.silkscreen-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "38px"
  refdes-tag:
    textColor: "{colors.silkscreen-ink}"
    typography: "{typography.designator}"
    rounded: "{rounded.tag}"
    padding: "2px 7px 1px"
  evidence-panel:
    rounded: "{rounded.panel}"
    padding: "16px 18px 14px"
  material-card:
    backgroundColor: "#ffffff"
    rounded: "{rounded.card}"
  media-frame:
    backgroundColor: "{colors.solder-mask-3}"
    rounded: "{rounded.frame}"
---

# Design System: Ijadah 2026 Achievements Board

## Overview

**Creative North Star: "The Live Circuit Board"**

The whole presentation is a populated printed circuit board seen from above. The ground is white solder mask with a faint copper dot pour; content sits on it the way components sit on a board. Each goal is an IC package with a silkscreen designator (U1 to U4), each achievement is a round ENIG gold pad on that goal's net, and each piece of evidence is a test point. Advancing a slide sends current along a copper trace and lights the next pad. The board metaphor is structural, not decorative: every recurring device (trace, pad, test-point ring, designator tag, mounting hole) carries meaning about where the viewer is in the year.

The register is a technical drawing presented to evaluators: light, precise, and calm, with dense but legible Arabic-first text set large enough for a projector at 1600 by 900. Colour is mostly neutral board and ink; the four net colours, taken from the college logo, are the only saturated hues and each one belongs to one goal. Depth is shallow and physical (a stage card lifted off the desk, chip packages with a soft drop shadow, frames with a contact shadow), never glassy.

**Key Characteristics:**
- Fixed 1600 by 900 stage scaled to the viewport, with an 84px top rail, 64px bottom rail and four gold mounting holes at the corners; phones switch to a scrolling browse mode.
- White solder mask ground with a 24px copper dot grid.
- One net colour per goal, used for its trace, lit pad halo, link outlines and numbering.
- Copper means unlit or pending; gold means lit, done, or here.
- Alexandria for display, Readex Pro for reading, Martian Mono only for designators and counts.
- Bilingual and mirrored: Arabic RTL by default, English LTR; logical properties throughout.
- Motion is current flow: exponential ease-out, traces and pulses at 600 to 900ms, reveals at about 400ms.

## Colors

A pale green-white board, copper and gold metallics, near-black silkscreen ink, and four logo-derived net colours that each own one goal.

### Primary
- **ENIG Gold** (enig-gold): the lit state. Lit pads, the progress trace pads already passed, the Ijadah rail when lit, the video scrubber fill, test-point rings. Always paired with **Gold Deep** (gold-deep) as its rim and **Gold Highlight** (gold-hi) as its specular centre; the three together form the pad gradient. Gold Deep is also the focus ring colour.
- **Copper** (copper) and **Dim Copper** (copper-dim): the unlit state. Unlit traces, unlit pads, the progress line, scrollbars and the ground dot pour (copper at 9 to 16 percent alpha). Copper at full strength is the link colour.

### Secondary (goal nets)
- **Net 1 Green** (net-1-green), **Net 2 Blue** (net-2-blue), **Net 3 Red** (net-3-red), **Net 4 Brown** (net-4-brown): one per goal, in that order, with the fourth reserved for administrative work. Applied through a scoped `--net` variable so a component never names a specific goal colour. Used on lit traces, pad halos (22 percent mix), test-point link outlines and hover fills, active numbering, and the material card hover ring. Each has a **soft** tint (net-N-soft) for quiet backgrounds; the goal classification tag mixes 10 percent net into the mask instead.

### Neutral
- **Solder Mask** (solder-mask): the board surface and the overlay ground.
- **Solder Mask 2 / 3** (solder-mask-2, solder-mask-3): the desk behind the stage, hover fills, empty media frames.
- **Mask Edge** (mask-edge): hairlines, rail dividers, inactive button rings, card outlines.
- **Silkscreen Ink** (silkscreen-ink): all primary text, solid buttons, designator outlines, tooltips.
- **Ink 2** (ink-2): secondary reading text and subtitles. **Ink 3** (ink-3): metadata, hints, stats labels.
- **Ink 4** (ink-4): inactive numbering and legend marks only; it does not meet text contrast and is not a reading colour.
- **IC Package / Package 2 / Pin Tin** (ic-package, ic-package-2, pin-tin): the chip bodies and their pin rows, in SVG and in the 3D board.
- **Video Black** (video-black): the video player well and its control bar.

### Named Rules
**The Copper Then Gold Rule.** Copper is the off state and gold is the on state, everywhere: traces, pads, rails, scrubbers. Nothing else lights gold, and nothing that is lit stays copper.

**The One Net Per Goal Rule.** A goal's colour appears only on that goal's slides and its own map lane; the four colours appear together only where all four goals are summarized (the map, the closing bus, the four-segment byline stripe). Components read colour from `--net`, never from a hard-coded hue.

## Typography

**Display Font:** Alexandria Variable (with Readex Pro Variable, system-ui)
**Body Font:** Readex Pro Variable (with Alexandria Variable, system-ui)
**Label/Mono Font:** Martian Mono 400 and 600 (with ui-monospace)

**Character:** Two geometric Arabic-Latin families that share proportions, so a bilingual line never changes texture when it switches script. Alexandria carries weight and authority in titles; Readex Pro stays open and even at reading sizes. Martian Mono is the silkscreen: designators, slide counter, numbers.

### Hierarchy
- **Display** (700, 62px Arabic / 56px English, 1.22 / 1.12): the cover title and the closing thanks (66px). Once per slide at most.
- **Headline** (700, 34 to 42px, 1.3): slide titles: map heading, goal titles (40px when short, wrapped at 34ch), evidence headings at 30px.
- **Title** (600, 20 to 26px, 1.4): lane goal names, probe labels, evidence column titles, material card titles, presenter name (500).
- **Body** (400, 21 to 23px, 1.55 to 1.7): achievement text and evidence descriptions, measure capped at 62ch. Drops to 21px on dense nets and 17px inside multi-column evidence panels.
- **Label** (500, 15px): buttons, links, rail text, stats; 13px for tooltips and media tags.
- **Designator** (Martian Mono 600, 12 to 15px, tabular): U1 to U4 refdes tags, the counter (03 / 16), item numbers 01, 02, evidence counts.

### Named Rules
**The Silkscreen Rule.** Martian Mono is reserved for things a board would print in silkscreen: designators, numbers, counts. It never sets a sentence or a heading.

**The Projector Floor Rule.** On the stage, reading text stays at 17px or larger and achievement text at 21px or larger; browse mode on phones may drop to 16px.

## Layout

The presentation is a fixed 1600 by 900 stage (`--stage-w`, `--stage-h`) scaled to fit the window and centred on a darker desk gradient. The stage is a three-row grid: an 84px top rail (designator and goal name at the reading start, logo strip centred, actions at the end), the slide area, and a 64px bottom rail (counter, the progress trace, previous and next). Slides use a 64px inline gutter.

Within slides, layout follows the board: the map is four horizontal lanes (chip, name, net, stats) beside a vertical Ijadah rail; a goal slide is a chip at the start with its net running down and pads branching off to each achievement row (130px pad column, 44px number, text to 62ch, test-point link at the end); a single evidence slide is a 540px claim column, a 40px wire, and the media; multi-evidence slides use two or three equal columns with 30px gaps. Spacing rhythm clusters at 6, 8, 14, 18, 24 and 28px.

Everything uses logical properties and mirrors for RTL; SVG nets flip with `scaleX(-1)`. Below the stage breakpoint the deck switches to browse mode: rails compact (logo on its own row), slides scroll vertically, grids collapse to one column, the 3D board, wire and Ijadah rail are hidden, and pads leave the progress trace.

**The No Overlap Rule.** Text is never laid over imagery or the 3D scene; the cover is a split with the title column (640px) beside the board, not on it.

## Elevation & Depth

A physical, shallow hybrid. The stage is a card lifted from the desk with a layered ink-tinted shadow and an inner white highlight; on the board itself, surfaces are flat and separated by 1 to 1.5px inset rings in mask edge or net colour. Real shadows are reserved for objects that would physically stand off a board: chip packages, media frames, material cards, the start pad. All shadows are tinted with silkscreen ink (rgba 24, 32, 27), never neutral black, except over the dark lightbox and video.

### Shadow Vocabulary
- **Stage lift** (`0 1px 0 rgba(255,255,255,0.9) inset, 0 0 0 1px #c9d2c3, 0 24px 60px -24px rgba(24,32,27,0.28), 0 6px 16px -6px rgba(24,32,27,0.14)`): the stage card only.
- **Component drop** (`drop-shadow(0 6px 8px rgba(24,32,27,0.22))`): chip package SVGs.
- **Frame contact** (`0 0 0 1px rgba(24,32,27,0.14), 0 18px 34px -20px rgba(24,32,27,0.45), 0 3px 8px -3px rgba(24,32,27,0.16)`): image and media frames.
- **Card rest / hover** (`0 0 0 1px #c9d2c3, 0 18px 34px -22px rgba(24,32,27,0.45)` to a 1.5px net ring with `0 24px 40px -22px`): material cards; hover also lifts 3px.
- **Pad halo** (`0 0 0 4px` net at 22 percent): a lit pad's glow; gold at 20 to 30 percent for the Ijadah rail and current progress pad.

### Named Rules
**The Stand-Off Rule.** Only parts that would sit above a real board cast a shadow. Panels, lanes and tags are rings on the mask, not floating cards.

## Shapes

Round where the board is round, square-ish where it is printed. Pads, test points, mounting holes, nav buttons and the progress pads are circles; buttons and links are full pills; silkscreen tags (refdes, rail label) have tight 4px corners and an ink outline; containers step up from 8px (class tags) to 12px (frames, video) to 16px (cards, lanes) to 18px (evidence panels) to 22px (the stage). Traces are 3 to 6px strokes with round caps and joins, routed orthogonally with 45 degree branches. The pad is drawn as a radial gradient: a mask-coloured drill hole, then gold-hi, gold and a gold-deep rim.

## Components

### Buttons
- **Start pad** (primary): an ink pill, 56px tall, with a breathing gold pad dot leading the label in Alexandria 19px. Hover lifts 2px and deepens the shadow; active presses back with a 0.98 scale.
- **Solid** (open material): the same ink pill at 40px.
- **Rail buttons:** transparent ink-2 pills at 40px, mask-2 fill on hover, mask-3 on press; the active toggle gets a 1.5px inset ink ring. Icon-only variant is a 40px circle.
- **Nav buttons:** 44px circles on the mask with a 1.5px mask-edge ring that turns ink on hover; next is filled ink. Disabled drops to 35 percent opacity. Arrows mirror in RTL.

### Test-point link
The bridge from an achievement to its evidence: a 38px pill with a 1.5px net-coloured inset ring and a probe icon. Hover fills it with the net colour and white text. Its quieter sibling, the achievement back-link, is a 32px pill with a mask-edge ring on translucent white.

### Designator tag
Martian Mono 600 at 12px, ink text in a 1.5px ink outline with 4px corners. Names the current chip (U1 to U4) in the top rail and labels the Ijadah rail.

### Cards / Containers
- **Evidence panel:** 18px corners, translucent white (50 percent, 82 percent when active), 1px mask-edge inset ring that becomes a 45 percent net ring plus a soft shadow when its pad lights.
- **Material card:** white, 16px corners, a 200px art well on mask-2 with the preview multiplied in, then icon tile, title and an ink Open pill.
- **Media frame:** 12px corners, mask-3 placeholder, frame contact shadow; images zoom 2.5 percent on hover and reveal a round ink zoom button.

### Navigation
The bottom rail is the board's own progress trace: a dim copper line with one 14px pad per slide; passed pads are gold, the current pad is gold-hi at 1.45 scale with a net halo, and the lit line fills in the current goal's net colour. Hovering a pad shows an ink tooltip with the slide name. A mono counter (current in ink 600, total in ink-3) sits at the start.

### Chip package (signature)
Each goal is an SVG IC: a near-black package body with pin rows in tin, a net-coloured pin-one dot, and its designator. On goal slides the chip anchors the top of the net that runs down to the achievement pads. The cover's 3D board (WebGL) assembles the same four chips and their traces in timed steps; without capable WebGL a flat chip board stands in.

### Video player
A video-black well with a large round mask-coloured play button (with a translucent mask ring), and a floating dark control bar whose scrubber is a dim copper rail with a gold fill and a pad-shaped head. The bar hides during playback and returns on hover or focus.

### Rebuilt materials
Embedded documents and decks (memory, JFET, logic) are rebuilt as full-screen overlays on the same mask and dot pour, with a 68px header carrying the logo and title. Each keeps its own prefixed stylesheet but draws on the shared tokens.

## Do's and Don'ts

### Do:
- **Do** set every surface on the solder mask (#f3f6f1) with the 24px copper dot pour; the overlay and stage share it.
- **Do** route colour through `--net` so a component lights in its goal's colour automatically.
- **Do** show progress as current: a trace lighting from copper to the net colour and a pad turning gold, with exponential ease-out (cubic-bezier(0.16, 1, 0.3, 1)).
- **Do** keep the logo strip in the top rail of every slide and every material overlay.
- **Do** write layout with logical properties and mirror directional SVG and arrows for RTL.
- **Do** keep Martian Mono to designators, counters and numbers.

### Don't:
- **Don't** lay text over the 3D board, imagery or video; split the space instead.
- **Don't** use gold for anything that is not lit, done, current or a test point.
- **Don't** introduce a fifth saturated hue; the four nets plus copper and gold are the whole chromatic range.
- **Don't** use ink-4 (#8a958d) for reading text; it is for inactive marks only.
- **Don't** float panels with drop shadows; separate them with inset rings and reserve shadows for chips, frames, cards and the stage.
- **Don't** loop motion in the deck, apart from the start pad's slow breathing dot; continuous motion belongs only to explanatory diagrams inside rebuilt materials.
- **Don't** use emoji or em dashes in any interface text.
