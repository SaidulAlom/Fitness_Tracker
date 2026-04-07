import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Careers — FORGEFIT' };

export default function CareersPage() {
  const roles = [
    { dept: 'Engineering', title: 'Senior Full-Stack Engineer', location: 'Remote' },
    { dept: 'Engineering', title: 'iOS Engineer', location: 'Remote' },
    { dept: 'Design', title: 'Product Designer', location: 'Remote' },
    { dept: 'Marketing', title: 'Content & SEO Lead', location: 'Remote' },
    { dept: 'Operations', title: 'Customer Success Manager', location: 'Remote' },
  ];

  return (
    <StaticPage label="Careers" title="Join the Team">
      <p>We're building the future of fitness tracking. If you're obsessed with craft, care deeply about health, and want to work with a team that ships fast — we'd love to hear from you.</p>
      <h2>Open Roles</h2>
      <div className="careers-list">
        {roles.map((r) => (
          <div key={r.title} className="career-card">
            <div className="career-dept">{r.dept}</div>
            <div className="career-title">{r.title}</div>
            <div className="career-location">📍 {r.location}</div>
          </div>
        ))}
      </div>
      <h2>Don't see your role?</h2>
      <p>We hire for talent over titles. Send your CV and a note about what you'd build at ForgeFit to <strong>careers@forgefit.io</strong></p>
    </StaticPage>
  );
}
