import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Privacy Policy — FORGEFIT' };

export default function PrivacyPage() {
  return (
    <StaticPage label="Legal" title="Privacy Policy">
      <p><em>Last updated: January 1, 2026</em></p>
      <h2>1. Information We Collect</h2>
      <p>We collect information you provide directly (name, email, workout data) and information collected automatically (usage data, device info, cookies).</p>
      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To provide and improve the ForgeFit service</li>
        <li>To send transactional emails (receipts, password resets)</li>
        <li>To send product updates (you can opt out at any time)</li>
        <li>To analyze usage patterns and improve features</li>
      </ul>
      <h2>3. Data Sharing</h2>
      <p>We do not sell your personal data. We share data only with service providers necessary to operate ForgeFit (Stripe for payments, Vercel for hosting) under strict data processing agreements.</p>
      <h2>4. Data Retention</h2>
      <p>We retain your data for as long as your account is active. You may request deletion at any time by emailing <strong>privacy@forgefit.io</strong></p>
      <h2>5. Your Rights</h2>
      <p>Depending on your location, you may have rights to access, correct, delete, or export your data. Contact <strong>privacy@forgefit.io</strong> to exercise these rights.</p>
      <h2>6. Contact</h2>
      <p>Questions about this policy? Email <strong>privacy@forgefit.io</strong></p>
    </StaticPage>
  );
}
