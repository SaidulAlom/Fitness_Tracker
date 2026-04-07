"use client";

import { createContext, useContext, useRef, useCallback, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

// Ordered list of routes — index determines left/right direction
const ROUTE_ORDER = ['/', '/dashboard', '/plans', '/library', '/progress', '/challenges', '/membership'];

function routeIndex(href: string) {
  // strip hash for comparison
  const path = href.split('#')[0];
  const idx = ROUTE_ORDER.indexOf(path);
  return idx === -1 ? 0 : idx;
}

type TransitionCtx = { navigate: (href: string) => void };
const TransitionContext = createContext<TransitionCtx>({ navigate: () => {} });

export function useTransition() {
  return useContext(TransitionContext);
}

const DURATION = 380;

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<'enter' | 'exit'>('enter');
  // 1 = coming from right (slide left→right), -1 = coming from left (slide right→left)
  const [dir, setDir] = useState<1 | -1>(1);
  const pendingRef = useRef<string | null>(null);

  useEffect(() => {
    setPhase('enter');
  }, [pathname]);

  const navigate = useCallback((href: string) => {
    if (href.split('#')[0] === pathname) return;
    const direction = routeIndex(href) >= routeIndex(pathname) ? 1 : -1;
    setDir(direction);
    pendingRef.current = href;
    setPhase('exit');
    setTimeout(() => {
      if (pendingRef.current) {
        router.push(pendingRef.current);
        pendingRef.current = null;
      }
    }, DURATION);
  }, [pathname, router]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      <div
        className={`page-transition page-${phase}`}
        style={{ '--slide-dir': dir } as React.CSSProperties}
      >
        {children}
      </div>
    </TransitionContext.Provider>
  );
}
