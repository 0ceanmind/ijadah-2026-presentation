# Product

<!-- impeccable:product-schema 1 -->

> Written from the project brief (CLAUDE.md) and the user's one question round on 2026-12-02. The project rules forbid further questions once implementation starts, so facts marked *(inferred)* come from the source PowerPoint rather than a direct answer.

## Platform

web

## Stack

delegated: Vite + React + TypeScript, Three.js through @react-three/fiber for the 3D board, Motion for orchestrated step animation. Static build, deployed to Vercel from a public GitHub repository on account `0ceanmind`.

## Users

- **Evaluators of the Ijadah 2026 performance system** *(inferred)*: head of department and college evaluation committee at Shinas Vocational College (Ministry of Labour, Sultanate of Oman). They sit through a live presentation on a projector or large screen, and later open the shared link on a laptop or phone to check evidence.
- **The presenter**, Engineer Hind Ali Al-Omrani, electronics engineering department, who drives the deck live with keyboard or clicker.

## Product Purpose

Present Hind's 2026 achievements against her three annual goals, each achievement tied to its supporting evidence (photos, screenshots, videos, teaching materials), so evaluators can see the claim and verify the proof in the same place. Success: every achievement is readable at projector distance, and every piece of evidence opens in place, clearly and smoothly, without leaving the presentation.

## Positioning

An achievement file that behaves like the presenter's own discipline: an electronics engineer's year shown as a working circuit board, where each achievement is a pad that lights when current reaches it and each evidence item is a test point you can probe.

## Operating Context

- Delivered live, slide by slide, with step-by-step reveals; also browsed asynchronously from a link.
- Bilingual: Arabic (default, right to left) and English (left to right) through a language toggle, never side by side.
- The source structure is `Presentation1.pptx` (13 slides): three goals with achievement tables, evidence slides, and an administrative achievements slide.

## Capabilities and Constraints

- Every embedded material plays inside the site: three portrait videos, a 21-slide "Computer Memory" teaching deck, a JFET formulas and problems document, and the live Logisim web simulator.
- The embedded deck and document are remade natively in the site's own design language, not shown as screenshots.
- No emojis, no em dashes, no overlapping elements. The logo strip appears on every slide.
- Content is kept exactly as in the PowerPoint, typos and labels included (user's answer: no corrections).
- All evidence is shown unmodified, including names and email addresses (user's answer: keep everything as is).

## Brand Commitments

- `LOGO.jpeg`: three marks in one strip, Oman Vision 2040, Shinas Vocational College, Sultanate of Oman Ministry of Labour. Shown on every slide.
- Presenter name in English as in the brief: "Hind Ali Al-Omrani". Arabic: "هند علي العمراني".
- Title: "Presentation of achievements and supporting evidence for the 2026 Ijadah system".

## Evidence on Hand

- `source/main/`: slide photos and screenshots (field visit, competition plaques, INNOVOEX 2025 poster, component orders, Logisim email and circuit, exam timetables, orientation week post, community workshop poster, workshop proposal email and letter, workshop before photos).
- `source/videos/`: `field-visit.mp4` (45 s, hospital visit), `community-workshop.mp4` (44 s, "Basics of Electronics" community workshop), `workshop-before.mp4` (6 s, workshop before reorganisation).
- `source/memory-deck/`, `source/jfet-doc/`: the embedded teaching materials.
- Absent, never to be fabricated: photos of the workshop after reorganisation, statistics or scores beyond counts derivable from the slides (3 goals, 21 listed achievements across goals and administrative work).

## Product Principles

1. Claim and proof side by side: no achievement without a path to its evidence.
2. Readable from the back of the room first; spectacle second.
3. The presenter controls pace: every reveal is a step the presenter triggers.
4. The source content is the record; design never rewrites it.
