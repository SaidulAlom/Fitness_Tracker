import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Terms of Service — FORGEFIT' };

export default function TermsPage() {
  return (
    <StaticPage label="Legal" title="Terms of Service">
      <p><em>Last updated: January 1, 2026</em></p>
      <h2>1. Acceptance of Terms</h2>
      <p>By using ForgeFit, you agree to these Terms of Service. If you do not agree, do not use the service.</p>
      <h2>2. Use of the Service</h2>
      <p>ForgeFit is provided for personal, non-commercial fitness tracking purposes. You may not use the service to distribute spam, conduct illegal activity, or reverse-engineer the platform.</p>
      <h2>3. Accounts</h2>
      <p>You are responsible for maintaining the security of your account and all activity that occurs under it. Notify us immediately of any unauthorized access at <strong>support@forgefit.io</strong></p>
      <h2>4. Subscriptions &amp; Billing</h2>
      <p>Paid plans are billed monthly or annually. Cancellations take effect at the end of the current billing period. No refunds are issued for partial periods.</p>
      <h2>5. Intellectual Property</h2>
      <p>All content, design, and code within ForgeFit is owned by ForgeFit Inc. Your workout data belongs to you.</p>
      <h2>6. Limitation of Liability</h2>
      <p>ForgeFit is not liable for any injury, loss, or damage arising from use of the platform or reliance on workout plans provided.</p>
      <h2>7. Changes to Terms</h2>
      <p>We may update these terms at any time. Continued use of the service after changes constitutes acceptance.</p>
      <h2>8. Contact</h2>
      <p>Questions? Email <strong>legal@forgefit.io</strong></p>
    </StaticPage>
  );
}
