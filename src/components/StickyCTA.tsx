"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function StickyCTA() {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const handleScroll = () => setHidden(window.scrollY < 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <Link href="/progress" className={`sticky-cta ${hidden ? 'hidden' : ''}`}>
      🔥 Start Training Now — It’s Free
    </Link>
  );
}
