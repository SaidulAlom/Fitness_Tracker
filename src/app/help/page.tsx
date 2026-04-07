import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Help Center — FORGEFIT' };

export default function HelpPage() {
  const faqs = [
    { q: 'How do I log a workout?', a: 'Go to Progress → Daily Log, fill in the exercise name, sets, reps, and weight, then hit "Log Workout".' },
    { q: 'Can I use ForgeFit on mobile?', a: 'Yes. The web app is fully responsive. Native iOS and Android apps are coming Q2 2026.' },
    { q: 'How do I cancel my subscription?', a: 'Go to Membership → Manage Plan → Cancel Subscription. You keep access until the end of your billing period.' },
    { q: 'Is my data backed up?', a: 'All data is stored in your browser\'s localStorage and synced to our servers on Pro plans.' },
    { q: 'How do I reset my progress?', a: 'Go to Settings → Data → Reset All Data. This action is irreversible.' },
    { q: 'What payment methods do you accept?', a: 'Visa, Mastercard, Amex, and PayPal. All payments are processed securely via Stripe.' },
  ];

  return (
    <StaticPage label="Support" title="Help Center">
      <p>Find answers to the most common questions below. Can't find what you need? Email us at <strong>support@forgefit.io</strong></p>
      <h2>Frequently Asked Questions</h2>
      <div className="faq-list">
        {faqs.map((f) => (
          <div key={f.q} className="faq-item">
            <div className="faq-q">{f.q}</div>
            <div className="faq-a">{f.a}</div>
          </div>
        ))}
      </div>
    </StaticPage>
  );
}
