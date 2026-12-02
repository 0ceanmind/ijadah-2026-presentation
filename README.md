# Ijadah 2026: achievements and supporting evidence

Interactive bilingual (Arabic / English) presentation of the 2026 Ijadah achievements and evidence prepared by Engineer Hind Ali Al-Omrani, Electronics Engineering Department, Shinas Vocational College.

The year is presented as a working circuit board: each goal is a chip, each achievement a pad on its net, each piece of evidence a test point that opens in place. The embedded teaching materials from the original PowerPoint (the "Computer Memory" deck, the JFET summary sheet and the Logisim circuit) are rebuilt as native interactive viewers.

## Presenting

| Action | Keys |
|---|---|
| Next step / slide | Arrow toward the reading direction (left in Arabic, right in English), Space, Page Down, clicker |
| Previous | Opposite arrow, Page Up |
| Goals board | M |
| Full screen | F |
| Close a viewer | Esc |

Every slide and step has its own link, for example `/#/goal-2/3`.

## Development

```
npm install
npm run dev
npm run build
```

Structure: `src/data/slides.ts` holds all slide content in both languages; `src/slides` renders each slide type; `src/remakes` holds the rebuilt teaching materials; media lives in `public/media`.
