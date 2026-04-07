import StaticPage from '../../components/StaticPage';

export const metadata = { title: 'Blog — FORGEFIT' };

export default function BlogPage() {
  const posts = [
    { date: 'Jan 12, 2026', tag: 'Training', title: 'Why Progressive Overload Is the Only Rule That Matters', excerpt: 'Every plateau you've ever hit has the same root cause — and the fix is simpler than you think.' },
    { date: 'Jan 5, 2026', tag: 'Nutrition', title: 'Protein Timing: What the Research Actually Says', excerpt: 'The anabolic window is real, but it's a lot wider than the supplement industry wants you to believe.' },
    { date: 'Dec 28, 2025', tag: 'Recovery', title: 'Sleep Is Your Most Powerful Performance Drug', excerpt: 'No pre-workout, no creatine, no cold plunge comes close to what 8 hours of quality sleep does for your gains.' },
    { date: 'Dec 20, 2025', tag: 'Mindset', title: 'The Identity Shift That Makes Consistency Effortless', excerpt: 'Stop trying to build habits. Start building an identity. Here's the difference and why it changes everything.' },
    { date: 'Dec 14, 2025', tag: 'Training', title: 'The Case for Training 3 Days a Week', excerpt: 'More sessions isn't always more progress. Here's how a minimalist schedule can outperform a 6-day split.' },
  ];

  return (
    <StaticPage label="Blog" title="Latest Articles">
      <div className="blog-list">
        {posts.map((p) => (
          <div key={p.title} className="blog-post">
            <div className="blog-meta"><span className="tag">{p.tag}</span><span className="blog-date">{p.date}</span></div>
            <h2 className="blog-title">{p.title}</h2>
            <p className="blog-excerpt">{p.excerpt}</p>
          </div>
        ))}
      </div>
    </StaticPage>
  );
}
