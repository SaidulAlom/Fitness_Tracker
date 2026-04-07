export default function Testimonials() {
  return (
    <section id="testimonials" className="section" style={{ background: 'var(--dark)' }}>
      <div className="container">
        <div className="reveal">
          <div className="section-label">Transformations</div>
          <h2 className="section-title">Real People.<br /><span className="neon">Real Results.</span></h2>
        </div>
        <div className="grid-3 reveal reveal-delay-1">
          <div className="testi-card">
            <div className="testi-stars">★★★★★</div>
            <p className="testi-quote">Lost 18kg in 4 months. The daily log kept me accountable every single day. I finally have abs I'm proud of.</p>
            <div className="testi-user">
              <div className="testi-avatar">💪</div>
              <div>
                <div className="testi-name">Marcus T.</div>
                <div className="testi-result">↓ 18kg in 4 months</div>
              </div>
            </div>
          </div>
          <div className="testi-card">
            <div className="testi-stars">★★★★★</div>
            <p className="testi-quote">Went from 60kg squat to 140kg in under a year following the Strength plan. The progress charts are insanely motivating.</p>
            <div className="testi-user">
              <div className="testi-avatar">🏋️</div>
              <div>
                <div className="testi-name">Priya S.</div>
                <div className="testi-result">↑ Squat 60kg → 140kg</div>
              </div>
            </div>
          </div>
          <div className="testi-card">
            <div className="testi-stars">★★★★★</div>
            <p className="testi-quote">As a total beginner the exercise library was a game-changer. Clear, no-nonsense guidance that actually works.</p>
            <div className="testi-user">
              <div className="testi-avatar">🔥</div>
              <div>
                <div className="testi-name">James O.</div>
                <div className="testi-result">6-month transformation</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
