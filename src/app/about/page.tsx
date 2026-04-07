import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'About Us — FORGEFIT' };

export default function AboutPage() {
  return (
    <StaticPage label="Company" title="About Us">
      <p>ForgeFit was founded in 2024 by a team of athletes and engineers who believed fitness tracking should be powerful, beautiful, and built for real people — not spreadsheets.</p>
      <h2>Our Mission</h2>
      <p>To give every athlete — from first-time gym-goers to elite competitors — the tools to train smarter, track progress honestly, and stay consistent for life.</p>
      <h2>Our Team</h2>
      <p>We're a remote-first team of 18 people spread across 9 countries. We lift, run, cycle, and swim. We eat our own dog food every single day.</p>
      <h2>Our Values</h2>
      <ul>
        <li><strong>Consistency over intensity</strong> — small daily actions compound into extraordinary results.</li>
        <li><strong>Data without obsession</strong> — numbers should inform, not control.</li>
        <li><strong>Built for athletes, by athletes</strong> — every feature ships because we needed it ourselves.</li>
      </ul>
    </StaticPage>
  );
}
