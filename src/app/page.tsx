"use client";

import { useEffect } from 'react';
import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import Footer from '../components/Footer';
import StickyCTA from '../components/StickyCTA';

export default function Home() {
  useEffect(() => {
    const heroContent = document.querySelector('.hero-content') as HTMLElement;
    if (heroContent) {
      heroContent.style.opacity = '0';
      heroContent.style.transform = 'translateY(40px)';
      heroContent.style.transition = 'opacity .9s var(--ease-out), transform .9s var(--ease-out)';
      requestAnimationFrame(() => {
        setTimeout(() => {
          heroContent.style.opacity = '1';
          heroContent.style.transform = 'none';
        }, 100);
      });
    }
  }, []);

  return (
    <>
      <Navigation />
      <Hero />
      <Marquee />
      <Footer />
      <StickyCTA />
    </>
  );
}
