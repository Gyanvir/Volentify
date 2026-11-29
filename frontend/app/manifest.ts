import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Volentify - Humanitarian Disaster Intelligence Platform',
    short_name: 'Volentify',
    description:
      'Live incident mapping, offline mesh field reports, hazard forecasting and volunteer dispatch for India’s disaster responders.',
    start_url: '/',
    display: 'standalone',
    background_color: '#07080a',
    theme_color: '#07080a',
    icons: [
      {
        src: '/brand/volentify-mark-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/brand/volentify-mark-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/brand/volentify-mark.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
