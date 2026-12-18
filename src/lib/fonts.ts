import { Antonio, Inter, Instrument_Serif, JetBrains_Mono } from 'next/font/google';

// Charte Lonside v1.0 — polices auto-hébergées par next/font (aucun appel CDN, RGPD).

/** Titres & display. */
export const antonio = Antonio({
  variable: '--font-display',
  subsets: ['latin'],
  display: 'swap',
});

/** Corps de texte. */
export const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
  display: 'swap',
});

/** Repères : numéros d'étape, durées, prix, étiquettes. */
export const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

/** Citations uniquement (serif italique). Non préchargée : usage ponctuel. */
export const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  weight: '400',
  style: 'italic',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

export const fontVariables = [
  inter.variable,
  jetbrainsMono.variable,
  antonio.variable,
  instrumentSerif.variable,
].join(' ');
