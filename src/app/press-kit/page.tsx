import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Press Kit — FORGEFIT' };

export default function PressKitPage() {
  return (
    <StaticPage label="Company" title="Press Kit">
      <p>For media inquiries, interviews, and press coverage, contact us at <strong>press@forgefit.io</strong></p>
      <h2>Brand Assets</h2>
      <ul>
        <li>Logo (SVG, PNG — light &amp; dark variants)</li>
        <li>Brand color palette &amp; typography guide</li>
        <li>Product screenshots &amp; UI mockups</li>
        <li>Founder headshots</li>
      </ul>
      <h2>Key Facts</h2>
      <ul>
        <li>Founded: 2024</li>
        <li>Users: 120,000+</li>
        <li>Workouts logged: 2.4 million</li>
        <li>Team size: 18</li>
        <li>Headquarters: Remote-first</li>
      </ul>
      <h2>Recent Coverage</h2>
      <p>ForgeFit has been featured in <em>TechCrunch</em>, <em>Men's Health</em>, <em>Wired</em>, and <em>Product Hunt</em> (#1 Product of the Day, March 2025).</p>
      <p style={{ marginTop: '32px' }}>Download the full press kit or request assets at <strong>press@forgefit.io</strong></p>
    </StaticPage>
  );
}
