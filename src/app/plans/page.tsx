import Navigation from '../../components/Navigation';
import Plans from '../../components/Plans';
import Footer from '../../components/Footer';
import Toast from '../../components/Toast';

export const metadata = { title: 'Plans — FORGEFIT' };

export default function PlansPage() {
  return (
    <>
      <Navigation />
      <div style={{ paddingTop: '80px' }}>
        <Plans />
      </div>
      <Footer />
      <Toast />
    </>
  );
}
