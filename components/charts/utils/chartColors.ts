import { useTheme } from '@mui/material/styles'

/**
 * Brand-derived chart color palette.
 * Sourced from core/theme/palette/index.ts to stay in sync with the design system.
 */
export const CHART_COLORS: string[] = [
  '#0FB79A', // primary Aurora Green (brand[500])
  '#00D0FF', // secondary cyan  (secondary.main)
  '#11C28B', // success green   (success.main)
  '#55ADFF', // info blue       (info.main)
  '#FFB703', // warning yellow  (warning.main)
  '#8B5CF6', // purple          (customColors.planAvatar)
  '#FF4D4F', // error red       (error.main)
  '#27AAE1', // aqua            (customColors.lightAqua)
]

/** Returns the color at `index`, cycling through the palette if needed. */
export function getChartColor(index: number, customColors?: string[]): string {
  const palette = customColors ?? CHART_COLORS
  return palette[index % palette.length]
}

/**
 * Hook that returns a theme-aware chart palette.
 * Values are read directly from the MUI theme so they respond to
 * theme mode changes (dark / light) at runtime.
 */
export function useChartColors(customColors?: string[]): string[] {
  const theme = useTheme()

  if (customColors) return customColors

  const p = theme.palette
  return [
    p.primary?.main ?? CHART_COLORS[0],   // #0FB79A
    p.secondary?.main ?? CHART_COLORS[1], // #00D0FF
    p.success?.main ?? CHART_COLORS[2],   // #11C28B
    p.info?.main ?? CHART_COLORS[3],      // #55ADFF
    p.warning?.main ?? CHART_COLORS[4],   // #FFB703
    CHART_COLORS[5],                      // #8B5CF6 (purple)
    p.error?.main ?? CHART_COLORS[6],     // #FF4D4F
    CHART_COLORS[7]                       // #27AAE1 (aqua)
  ]
}
