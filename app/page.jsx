'use client';

import dynamic from 'next/dynamic';

// react-globe.gl tocca `window` all'import: caricato solo client-side.
const CivilGlobe = dynamic(() => import('@/components/CivilGlobe'), {
  ssr: false,
  loading: () => <div className="loading">Carico il globo…</div>,
});

export default function Home() {
  return (
    <main>
      <CivilGlobe />
    </main>
  );
}
