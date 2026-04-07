export default function Membership() {
  return (
    <section id="membership" className="section">
      <div className="container" style={{ textAlign: 'center' }}>
        <div className="reveal">
          <div className="section-label" style={{ justifyContent: 'center', display: 'flex' }}>
            Membership
          </div>
          <h2 className="section-title">
            Choose Your<br /><span className="neon">Tier</span>
          </h2>
          <p className="section-sub" style={{ margin: '0 auto 48px' }}>
            Start free, upgrade when you're ready to go deeper. No contracts. Cancel anytime.
          </p>
        </div>

        <div className="pricing-grid reveal reveal-delay-1">
          <div className="pricing-card">
            <div className="pricing-tier">Free Plan</div>
            <div className="pricing-price"><sup>$</sup>0</div>
            <div className="pricing-period">Forever free</div>
            <ul className="pricing-features">
              <li className="included"><span className="feat-check">✅</span> Daily workout log</li>
              <li className="included"><span className="feat-check">✅</span> 50 exercises</li>
              <li className="included"><span className="feat-check">✅</span> Basic progress stats</li>
              <li className="included"><span className="feat-check">✅</span> 1 active challenge</li>
              <li><span className="feat-check" style={{ opacity: 0.3 }}>✕</span> Advanced analytics</li>
              <li><span className="feat-check" style={{ opacity: 0.3 }}>✕</span> Custom workout plans</li>
              <li><span className="feat-check" style={{ opacity: 0.3 }}>✕</span> AI coaching</li>
              <li><span className="feat-check" style={{ opacity: 0.3 }}>✕</span> Nutrition tracking</li>
            </ul>
            <button className="pricing-btn pricing-btn-ghost">Get Started Free</button>
          </div>

          <div className="pricing-card featured">
            <div className="pricing-popular">Most Popular</div>
            <div className="pricing-tier">Pro Plan</div>
            <div className="pricing-price"><sup>$</sup>12</div>
            <div className="pricing-period">per month, billed annually</div>
            <ul className="pricing-features">
              <li className="included"><span className="feat-check">✅</span> Everything in Free</li>
              <li className="included"><span className="feat-check">✅</span> 500+ exercises + videos</li>
              <li className="included"><span className="feat-check">✅</span> Advanced analytics & charts</li>
              <li className="included"><span className="feat-check">✅</span> Unlimited challenges</li>
              <li className="included"><span className="feat-check">✅</span> Custom workout builder</li>
              <li className="included"><span className="feat-check">✅</span> AI coaching suggestions</li>
              <li className="included"><span className="feat-check">✅</span> Nutrition & macro tracking</li>
              <li className="included"><span className="feat-check">✅</span> Priority support</li>
            </ul>
            <button className="pricing-btn pricing-btn-solid">Go Pro Now →</button>
          </div>
        </div>
      </div>
    </section>
  );
}
