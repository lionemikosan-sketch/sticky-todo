import type { NoteColor } from '../types'

export interface ColorDef {
  key: NoteColor
  label: string
  /** Card base background. */
  bg: string
  /** Card background (slightly stronger, for header). */
  bgStrong: string
  /** Primary text color on the card. */
  text: string
  /** Muted text color on the card. */
  textMuted: string
  /** Accent color used for dots / glow. */
  accent: string
  /** Soft glow color (rgba) used for the outer shadow. */
  glow: string
}

export const COLORS: Record<NoteColor, ColorDef> = {
  amber: {
    key: 'amber',
    label: 'アンバー',
    bg: '#f4c84a',
    bgStrong: '#f6cf5c',
    text: '#3a2c05',
    textMuted: 'rgba(58, 44, 5, 0.62)',
    accent: '#b5790a',
    glow: 'rgba(244, 200, 74, 0.45)',
  },
  mint: {
    key: 'mint',
    label: 'ミント',
    bg: '#5fd6c3',
    bgStrong: '#6fdccb',
    text: '#063b34',
    textMuted: 'rgba(6, 59, 52, 0.62)',
    accent: '#0a8f7d',
    glow: 'rgba(95, 214, 195, 0.45)',
  },
  coral: {
    key: 'coral',
    label: 'コーラル',
    bg: '#fb8a7e',
    bgStrong: '#fc998d',
    text: '#46150f',
    textMuted: 'rgba(70, 21, 15, 0.6)',
    accent: '#c43a2b',
    glow: 'rgba(251, 138, 126, 0.45)',
  },
  violet: {
    key: 'violet',
    label: 'バイオレット',
    bg: '#b3a4f5',
    bgStrong: '#bdb0f7',
    text: '#241a52',
    textMuted: 'rgba(36, 26, 82, 0.6)',
    accent: '#6a55c9',
    glow: 'rgba(179, 164, 245, 0.45)',
  },
  slate: {
    key: 'slate',
    label: 'スレート',
    bg: '#2a3340',
    bgStrong: '#313c4b',
    text: '#e7edf5',
    textMuted: 'rgba(231, 237, 245, 0.55)',
    accent: '#7d93ab',
    glow: 'rgba(125, 147, 171, 0.3)',
  },
}

export const COLOR_ORDER: NoteColor[] = [
  'amber',
  'mint',
  'coral',
  'violet',
  'slate',
]
