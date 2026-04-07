import Navigation from '../../components/Navigation';
import Progress from '../../components/Progress';
import ActiveWorkout from '../../components/ActiveWorkout';
import DailyLog from '../../components/DailyLog';
import BodyTracker from '../../components/BodyTracker';
import NutritionTracker from '../../components/NutritionTracker';
import PRTracker from '../../components/PRTracker';
import Footer from '../../components/Footer';
import Toast from '../../components/Toast';

export const metadata = { title: 'Progress — FORGEFIT' };

export default function ProgressPage() {
  return (
    <>
      <Navigation />
      <div style={{ paddingTop: '80px' }}>
        <Progress />
        <ActiveWorkout />
        <DailyLog />
        <BodyTracker />
        <NutritionTracker />
        <PRTracker />
      </div>
      <Footer />
      <Toast />
    </>
  );
}
