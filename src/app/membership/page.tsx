import Navigation from '../../components/Navigation';
import Testimonials from '../../components/Testimonials';
import Membership from '../../components/Membership';
import Footer from '../../components/Footer';

export const metadata = { title: 'Membership — FORGEFIT' };

export default function MembershipPage() {
  return (
    <>
      <Navigation />
      <div style={{ paddingTop: '80px' }}>
        <Testimonials />
        <Membership />
      </div>
      <Footer />
    </>
  );
}
