import Navigation from '../../components/Navigation';
import Challenges from '../../components/Challenges';
import Footer from '../../components/Footer';
import Toast from '../../components/Toast';

export const metadata = { title: 'Challenges — FORGEFIT' };

export default function ChallengesPage() {
  return (
    <>
      <Navigation />
      <div style={{ paddingTop: '80px' }}>
        <Challenges />
      </div>
      <Footer />
      <Toast />
    </>
  );
}
