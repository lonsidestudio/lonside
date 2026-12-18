import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/lib/i18n/request.ts');

const isDev = process.env.NODE_ENV === 'development';

const securityHeaders = [
  // Prevent DNS prefetching from leaking info
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  // Prevent clickjacking
  { key: 'X-Frame-Options', value: 'DENY' },
  // Prevent MIME sniffing
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Referrer policy
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Limit browser features
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  // HSTS — force HTTPS (only in prod)
  ...(!isDev
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
    : []),
  // Content Security Policy
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      // Next.js needs unsafe-inline for styles; unsafe-eval only in dev
      `script-src 'self' 'unsafe-inline' https://eu-assets.i.posthog.com https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ''}`,
      "style-src 'self' 'unsafe-inline'",
      // next/font self-hosts fonts — no external font CDN needed
      "font-src 'self'",
      "img-src 'self' data: blob: https://i.ytimg.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com",
      // API calls: self, Vercel vitals/speed-insights, PostHog EU and Google Analytics / GTM
      "connect-src 'self' vitals.vercel-insights.com https://vercel.com https://vercel-insights.com https://eu.i.posthog.com https://eu-assets.i.posthog.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com",
      "frame-src 'self' https://www.youtube-nocookie.com https://www.googletagmanager.com",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      ...(!isDev ? ['upgrade-insecure-requests'] : []),
    ]
      .join('; '),
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/(.*)',
      headers: securityHeaders,
    },
  ],
  // Enforce strict mode for React
  reactStrictMode: true,
  // Optimize images
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 95],
  },
  // Requis pour le reverse proxy PostHog (/ingest/e/) ; les trailing slashes publics sont normalisés dans src/proxy.ts
  skipTrailingSlashRedirect: true,
  // Reverse proxy PostHog EU pour fiabiliser la collecte face aux bloqueurs tiers
  rewrites: async () => [
    {
      source: '/ingest/static/:path*',
      destination: 'https://eu-assets.i.posthog.com/static/:path*',
    },
    {
      source: '/ingest/:path*',
      destination: 'https://eu.i.posthog.com/:path*',
    },
  ],
};

export default withNextIntl(nextConfig);
