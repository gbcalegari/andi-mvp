export interface ThemeColour {
  hex: string
  bg: string
  border: string
  text: string
}

export const THEME_COLOURS: ThemeColour[] = [
  { hex: '#0F6E56', bg: '#E1F5EE', border: '#9FE1CB', text: '#085041' },
  { hex: '#993C1D', bg: '#FAECE7', border: '#F0997B', text: '#712B13' },
  { hex: '#534AB7', bg: '#EEEDFE', border: '#AFA9EC', text: '#3C3489' },
  { hex: '#854F0B', bg: '#FAEEDA', border: '#FAC775', text: '#633806' },
  { hex: '#9B2257', bg: '#FCEEF5', border: '#F0A8CD', text: '#6B1740' },
]

export function getThemeColour(index: number): ThemeColour {
  return THEME_COLOURS[index % THEME_COLOURS.length]
}
