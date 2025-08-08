// src/app/page.tsx
'use client';

import dynamic from 'next/dynamic';

// Load LeafletMap only in the browser
const LeafletMap = dynamic(() => import('./LeafletMap'), { ssr: false });

export default function HomePage() {
  return (
    <main>
      <h1>Interactive Map Dashboard</h1>
      <LeafletMap />
    </main>
  );
}
