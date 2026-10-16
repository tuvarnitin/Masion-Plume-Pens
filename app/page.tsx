import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SmoothScroll from '@/components/layout/SmoothScroll';
import LoadingScreen from '@/components/ui/LoadingScreen';
import ScrollProgress from '@/components/ui/ScrollProgress';
import JourneyGate from '@/components/pen/JourneyGate';
import CraftsmanshipSection from '@/components/sections/CraftsmanshipSection';
import MaterialsSection from '@/components/sections/MaterialsSection';
import WritingStorySection from '@/components/sections/WritingStorySection';
import SpecificationsSection from '@/components/sections/SpecificationsSection';

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <LoadingScreen />
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <JourneyGate />
        <CraftsmanshipSection />
        <MaterialsSection />
        <WritingStorySection />
        <SpecificationsSection />
      </main>
      <Footer />
      <noscript>
        <style>{`.intro{display:none!important}`}</style>
      </noscript>
    </>
  );
}
