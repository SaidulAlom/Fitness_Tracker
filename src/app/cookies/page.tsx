import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Cookie Policy — FORGEFIT' };

export default function CookiesPage() {
  return (
    <StaticPage label="Legal" title="Cookie Policy">
      <p><em>Last updated: January 1, 2026</em></p>
      <h2>What Are Cookies</h2>
      <p>Cookies are small text files stored on your device when you visit a website. They help us remember your preferences and understand how you use ForgeFit.</p>
      <h2>Cookies We Use</h2>
      <ul>
        <li><strong>Essential cookies</strong> — required for the service to function (authentication, session management).</li>
        <li><strong>Analytics cookies</strong> — help us understand usage patterns so we can improve the product (Plausible Analytics — privacy-first, no personal data).</li>
        <li><strong>Preference cookies</strong> — remember your settings like theme and units.</li>
      </ul>
      <h2>We Do Not Use</h2>
      <ul>
        <li>Advertising or tracking cookies</li>
        <li>Third-party social media cookies</li>
        <li>Fingerprinting or cross-site tracking</li>
      </ul>
      <h2>Managing Cookies</h2>
      <p>You can disable cookies in your browser settings. Note that disabling essential cookies will prevent ForgeFit from functioning correctly.</p>
      <h2>Contact</h2>
      <p>Questions? Email <strong>privacy@forgefit.io</strong></p>
    </StaticPage>
  );
}
