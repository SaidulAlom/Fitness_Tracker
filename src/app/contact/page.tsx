import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Contact Us — FORGEFIT' };

export default function ContactPage() {
  return (
    <StaticPage label="Support" title="Contact Us">
      <p>We typically respond within 24 hours on business days.</p>
      <h2>General Inquiries</h2>
      <p>📧 <strong>hello@forgefit.io</strong></p>
      <h2>Support</h2>
      <p>📧 <strong>support@forgefit.io</strong></p>
      <h2>Press &amp; Media</h2>
      <p>📧 <strong>press@forgefit.io</strong></p>
      <h2>Partnerships &amp; Affiliates</h2>
      <p>📧 <strong>affiliates@forgefit.io</strong></p>
      <h2>Office Hours</h2>
      <p>Monday – Friday, 9am – 6pm UTC. We're a remote-first team — email is always the fastest way to reach us.</p>
    </StaticPage>
  );
}
