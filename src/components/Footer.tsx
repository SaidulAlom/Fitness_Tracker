import Link from 'next/link';

const socials = [
  { label: 'Instagram', icon: '📸', href: 'https://instagram.com/forgefit' },
  { label: 'Twitter/X',  icon: '🐦', href: 'https://x.com/forgefit' },
  { label: 'YouTube',   icon: '▶️', href: 'https://youtube.com/@forgefit' },
  { label: 'TikTok',    icon: '🎵', href: 'https://tiktok.com/@forgefit' },
];

export default function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-logo">FORGE<span>FIT</span></div>
            <p className="footer-desc">The most powerful, flexible fitness tracker for athletes of every level. Built to keep you consistent, motivated, and growing.</p>
            <div className="footer-social">
              {socials.map(({ label, icon, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="social-btn" title={label}>{icon}</a>
              ))}
            </div>
          </div>
          <div>
            <div className="footer-col-title">Product</div>
            <ul className="footer-links">
              <li><Link href="/plans">Workout Plans</Link></li>
              <li><Link href="/library">Exercise Library</Link></li>
              <li><Link href="/progress">Progress Tracking</Link></li>
              <li><Link href="/challenges">Challenges</Link></li>
              <li><Link href="/membership">Membership</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-col-title">Company</div>
            <ul className="footer-links">
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/careers">Careers</Link></li>
              <li><Link href="/press-kit">Press Kit</Link></li>
              <li><Link href="/affiliates">Affiliates</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-col-title">Support</div>
            <ul className="footer-links">
              <li><Link href="/help">Help Center</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms of Service</Link></li>
              <li><Link href="/cookies">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 ForgeFit. All rights reserved.</span>
          <span>Made with 💪 for athletes everywhere</span>
        </div>
      </div>
    </footer>
  );
}
