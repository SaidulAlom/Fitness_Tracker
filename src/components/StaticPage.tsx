import Navigation from './Navigation';
import Footer from './Footer';

interface Props {
  label: string;
  title: string;
  children: React.ReactNode;
}

export default function StaticPage({ label, title, children }: Props) {
  return (
    <>
      <Navigation />
      <main style={{ paddingTop: '80px' }}>
        <section className="section">
          <div className="container" style={{ maxWidth: '800px' }}>
            <div className="section-label">{label}</div>
            <h1 className="section-title">{title}</h1>
            <div className="static-body">{children}</div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
