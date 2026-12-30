import { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import type { LanguageCode } from './tokens';

const SF_PRO_FACES: Array<[string, string, string]> = [
  ['SF Pro Display', 'SF-Pro-Display-Regular.otf', '400'],
  ['SF Pro Display', 'SF-Pro-Display-Medium.otf', '500'],
  ['SF Pro Display', 'SF-Pro-Display-Semibold.otf', '600'],
  ['SF Pro Display', 'SF-Pro-Display-Bold.otf', '700'],
  ['SF Pro Text', 'SF-Pro-Text-Regular.otf', '400'],
  ['SF Pro Text', 'SF-Pro-Text-Medium.otf', '500'],
  ['SF Pro Text', 'SF-Pro-Text-Semibold.otf', '600'],
  ['SF Pro Text', 'SF-Pro-Text-Bold.otf', '700'],
];

const EXTRA_LANG_FACES: Partial<Record<LanguageCode, Array<[string, string, string]>>> = {
  zh: [
    ['MiSans', 'MiSans-Regular.ttf', '400'],
    ['MiSans', 'MiSans-Medium.ttf', '500'],
    ['MiSans', 'MiSans-Semibold.ttf', '600'],
    ['MiSans', 'MiSans-Bold.ttf', '700'],
  ],
};

/**
 * Loads genuine SF Pro Display / Text (and optional fallback fonts for non-English)
 * via explicit FontFace + Remotion delayRender so frames never capture fallback system fonts.
 */
export function useSnowFonts(language: LanguageCode = 'en'): void {
  const [handle] = useState(() => delayRender(`Loading snow-video fonts (${language})`));

  useEffect(() => {
    const faces = [...SF_PRO_FACES, ...(EXTRA_LANG_FACES[language] ?? [])];

    Promise.all(
      faces.map(async ([family, file, weight]) => {
        try {
          const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, {
            weight,
            style: 'normal',
          });
          await face.load();
          document.fonts.add(face);
        } catch {
          // Optional fallback face may not exist if user relies on system PingFang SC
        }
      })
    )
      .then(() => document.fonts.ready)
      .finally(() => continueRender(handle));
  }, [handle, language]);
}
