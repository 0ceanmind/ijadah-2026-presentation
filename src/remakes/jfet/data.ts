import doc from '../../../content/jfet-doc.json'
import type { L } from '../../i18n'

export { doc }

export type BiasId = 'vd' | 'self' | 'fixed'

/**
 * Which schematic parts each formula refers to, in the source's formula order.
 * Part ids are the names used in schematics.tsx.
 */
const parts: Record<BiasId, string[][]> = {
  vd: [
    ['VG', 'R1', 'R2', 'VDD'],
    ['VS', 'IS', 'RS', 'ID'],
    ['VG', 'VS', 'G', 'S'],
    ['gate', 'G'],
    ['ID', 'JFET'],
    ['VD', 'VDD', 'ID', 'RD', 'VRD'],
    ['VDS', 'VD', 'VS'],
    ['VDS', 'VDD', 'ID', 'RD', 'RS'],
    ['VRD', 'VRS', 'ID', 'RD', 'RS'],
    ['JFET'],
  ],
  self: [
    ['IG', 'gate'],
    ['VG', 'RG'],
    ['VS', 'IS', 'RS', 'ID'],
    ['VG', 'VS', 'ID', 'RS'],
    ['ID', 'JFET'],
    ['VD', 'VDD', 'ID', 'RD', 'VRD'],
    ['VDS', 'VD', 'VS', 'VDD', 'ID', 'RD', 'RS'],
    ['JFET', 'ID'],
  ],
  fixed: [
    ['IG'],
    ['S', 'src'],
    ['VG', 'VGG', 'RG'],
    ['VG', 'S', 'src', 'VGG'],
    ['ID', 'JFET'],
    ['VD', 'VDD', 'ID', 'RD', 'VRD'],
    ['VDS', 'VD', 'VDD', 'ID', 'RD'],
    ['JFET', 'ID'],
  ],
}

export type Bias = {
  id: BiasId
  title: string
  formulas: { text: string; parts: string[] }[]
  notes: string[]
}

const ids: BiasId[] = ['vd', 'self', 'fixed']

export const biases: Bias[] = doc.sections.map((s, i) => ({
  id: ids[i],
  title: s.title,
  formulas: s.formulas.map((f, k) => ({ text: f, parts: parts[ids[i]][k] ?? [] })),
  notes: s.notes,
}))

export const figureSrc = (png: string) => `/media/jfet/${png.replace(/\.png$/, '.webp')}`

export type SectionId = 'header' | 'symbols' | BiasId | 'aid' | 'problems'

export const sectionIndex: { id: SectionId; label: L }[] = [
  { id: 'header', label: { ar: 'الترويسة', en: 'Header' } },
  { id: 'symbols', label: { ar: 'الرموز', en: 'Symbols' } },
  { id: 'vd', label: { ar: 'انحياز مقسم الجهد', en: 'Voltage-divider bias' } },
  { id: 'self', label: { ar: 'الانحياز الذاتي', en: 'Self-bias' } },
  { id: 'fixed', label: { ar: 'الانحياز الثابت', en: 'Fixed bias' } },
  { id: 'aid', label: { ar: 'منحنى النقل التفاعلي', en: 'Transfer curve' } },
  { id: 'problems', label: { ar: 'المسائل', en: 'Problems' } },
]
