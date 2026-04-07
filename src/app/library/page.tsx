import Navigation from '../../components/Navigation';
import Library from '../../components/Library';
import Footer from '../../components/Footer';

export const metadata = { title: 'Exercise Library — FORGEFIT' };

export default function LibraryPage() {
  return (
    <>
      <Navigation />
      <div style={{ paddingTop: '80px' }}>
        <Library />
      </div>
      <Footer />
    </>
  );
}
