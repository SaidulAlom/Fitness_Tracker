import Navigation from '../../components/Navigation';
import Dashboard from '../../components/Dashboard';
import Footer from '../../components/Footer';
import Toast from '../../components/Toast';

export const metadata = { title: 'Dashboard — FORGEFIT' };

export default function DashboardPage() {
  return (
    <>
      <Navigation />
      <div style={{ paddingTop: '80px' }}>
        <Dashboard />
      </div>
      <Footer />
      <Toast />
    </>
  );
}
