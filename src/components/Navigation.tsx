'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getInsforge } from '@/lib/insforge';
import { signOut } from '@/lib/auth-actions';
import { useTransition } from './TransitionProvider';
import NotificationCenter from './NotificationCenter';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/plans', label: 'Plans' },
  { href: '/library', label: 'Library' },
  { href: '/progress', label: 'Progress' },
  { href: '/progress#log', label: 'Log' },
  { href: '/challenges', label: 'Challenges' },
  { href: '/membership', label: 'Membership' },
];

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<{ email: string; name?: string } | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    getInsforge().auth.getCurrentUser().then(({ data }) => {
      if (data?.user) setUser({ email: data.user.email, name: data.user.profile?.name });
    });
  }, [pathname]);

  const closeMenu = () => setMenuOpen(false);

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    router.push('/');
  };

  const { navigate } = useTransition();
  const displayName = user?.name?.split(' ')[0] ?? user?.email?.split('@')[0] ?? '';

  return (
    <>
      <nav id="navbar" className={scrolled ? 'scrolled' : ''}>
        <a href="/" className="nav-logo" onClick={e => { e.preventDefault(); navigate('/'); }}>
          FORGE<span>FIT</span>
        </a>
        <ul className="nav-links">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className={pathname === href ? 'active' : ''}
                onClick={e => { e.preventDefault(); navigate(href); }}
              >{label}</a>
            </li>
          ))}
        </ul>

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <NotificationCenter />
            <span style={{ fontFamily: 'var(--font-ui)', fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--neon)' }}>
              {displayName}
            </span>
            <button onClick={handleSignOut} className="nav-cta" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)' }}>
              Sign Out
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <NotificationCenter />
            <Link href="/sign-in" style={{ fontFamily: 'var(--font-ui)', fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>
              Sign In
            </Link>
            <Link href="/sign-up" className="nav-cta">Start Training</Link>
          </div>
        )}

        <div className="hamburger" aria-label="Open menu" role="button" onClick={() => setMenuOpen(true)}>
          <span></span><span></span><span></span>
        </div>
      </nav>

      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <button className="mobile-close" onClick={closeMenu}>✕</button>
        {navLinks.map(({ href, label }) => (
          <a key={href} href={href} onClick={e => { e.preventDefault(); closeMenu(); navigate(href); }}>{label}</a>
        ))}
        {user ? (
          <button onClick={() => { closeMenu(); handleSignOut(); }} style={{ fontFamily: 'var(--font-display)', fontSize: '48px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted)', background: 'none' }}>
            Sign Out
          </button>
        ) : (
          <Link href="/sign-in" onClick={closeMenu}>Sign In</Link>
        )}
      </div>
    </>
  );
}
