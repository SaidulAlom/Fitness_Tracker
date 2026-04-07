import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Affiliates — FORGEFIT' };

export default function AffiliatesPage() {
  return (
    <StaticPage label="Partners" title="Affiliate Program">
      <p>Earn 30% recurring commission for every paying customer you refer to ForgeFit. No cap. No expiry.</p>
      <h2>How It Works</h2>
      <ol>
        <li>Apply below and get approved within 48 hours.</li>
        <li>Get your unique referral link and marketing assets.</li>
        <li>Share with your audience — blog, YouTube, social, newsletter.</li>
        <li>Earn 30% of every payment your referrals make, for life.</li>
      </ol>
      <h2>Who It's For</h2>
      <ul>
        <li>Fitness coaches &amp; personal trainers</li>
        <li>Gym owners &amp; studio operators</li>
        <li>Fitness content creators &amp; influencers</li>
        <li>Health &amp; wellness bloggers</li>
      </ul>
      <h2>Payouts</h2>
      <p>Monthly payouts via PayPal or bank transfer. Minimum threshold: $50.</p>
      <p style={{ marginTop: '32px' }}>Apply at <strong>affiliates@forgefit.io</strong></p>
    </StaticPage>
  );
}
