'use client'

import { useTheme } from 'next-themes'

/**
 * Chart colours, stepped for each mode from the clinic brand (teal + amber) and checked with the
 * dataviz palette validator (lightness band, chroma floor, colour-blind separation, 3:1 contrast on
 * the card surface): light #008571 / #C2803A / #6A5FC1 on #FFFFFF, dark #1FA58B / #D08A3F / #8A8EE6
 * on #1C1B17. Roles are fixed everywhere: income (and single-series counts) = teal, expenses = amber,
 * net / profit = violet. Gray is for context ("not recorded", the non-highlighted bars).
 */
const LIGHT = {
  dark: false,
  teal: '#008571',
  amber: '#C2803A',
  violet: '#6A5FC1',
  context: '#CFCABD', // de-emphasised bars, "not recorded"
  track: '#F1EFE9', // empty bar track (surface-secondary)
  grid: '#ECE9E1',
  axis: '#D3CFC3',
  ink: '#1D1B16',
  muted: '#6E695E',
  surface: '#FFFFFF'
}
const DARK: typeof LIGHT = {
  dark: true,
  teal: '#1FA58B',
  amber: '#D08A3F',
  violet: '#8A8EE6',
  context: '#55514A',
  track: '#26241F',
  grid: '#2C2A25',
  axis: '#3D3A32',
  ink: '#F2F0EA',
  muted: '#A09B8E',
  surface: '#1C1B17'
}

export type VizColors = typeof LIGHT

export function useVizColors(): VizColors {
  const { resolvedTheme } = useTheme()
  return resolvedTheme === 'dark' ? DARK : LIGHT
}
