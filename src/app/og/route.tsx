import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import frMessages from '@/lib/i18n/messages/fr.json';
import enMessages from '@/lib/i18n/messages/en.json';

const MAX_TITLE_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 220;

const ANTONIO_FONT_URL =
  'https://fonts.gstatic.com/s/antonio/v19/gNMbW3NwSYq_9WD34ngK5F8vR8T0PVxx8J8.ttf';

let cachedAntonioFont: ArrayBuffer | null = null;

async function loadAntonioFont(): Promise<ArrayBuffer | null> {
  if (cachedAntonioFont) return cachedAntonioFont;
  try {
    const res = await fetch(ANTONIO_FONT_URL, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    cachedAntonioFont = await res.arrayBuffer();
    return cachedAntonioFont;
  } catch {
    return null;
  }
}

function sanitizeOgText(raw: string | null, fallback: string, maxLen: number): string {
  const cleaned = (raw || fallback)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return fallback.slice(0, maxLen);
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get('locale') === 'en' ? 'en' : 'fr';
  const messages = locale === 'en' ? enMessages : frMessages;

  const defaultTitle = messages.hero.h1;
  const defaultDescription = messages.metadata.description;

  const title = sanitizeOgText(searchParams.get('title'), defaultTitle, MAX_TITLE_LENGTH);
  const description = sanitizeOgText(
    searchParams.get('description'),
    defaultDescription,
    MAX_DESCRIPTION_LENGTH
  );

  const antonioFont = await loadAntonioFont();

  return new ImageResponse(
    (
      <div
        style={{
          background: '#000000',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          padding: '64px 72px',
          position: 'relative',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          overflow: 'hidden',
        }}
      >
        {/* Top bar : wordmark + domaine */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontFamily: antonioFont ? 'Antonio' : 'system-ui, sans-serif',
              fontSize: '30px',
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
            }}
          >
            LONSIDE
          </span>
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: '18px',
              color: '#a1a1aa',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            lonside.com
          </span>
        </div>

        {/* Main content */}
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          {/* La Ligne (1 px) */}
          <div
            style={{
              width: '100%',
              height: '1px',
              background: 'rgba(255, 255, 255, 0.25)',
              marginBottom: '36px',
            }}
          />

          <div
            style={{
              fontFamily: antonioFont ? 'Antonio' : 'system-ui, sans-serif',
              color: '#ffffff',
              fontSize: title.length > 55 ? '52px' : '64px',
              fontWeight: 700,
              lineHeight: 1.06,
              marginBottom: '24px',
              maxWidth: '1020px',
              textTransform: 'uppercase',
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </div>

          <div
            style={{
              color: '#d4d4d8',
              fontSize: '23px',
              maxWidth: '900px',
              lineHeight: 1.45,
            }}
          >
            {description}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(antonioFont
        ? {
            fonts: [
              {
                name: 'Antonio',
                data: antonioFont,
                style: 'normal',
                weight: 700,
              },
            ],
          }
        : {}),
      headers: {
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    }
  );
}
