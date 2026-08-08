import ExperienceCanvas from '@/components/ExperienceCanvas';
import PhotoOverlay from '@/components/PhotoOverlay';
import AudioDirector from '@/components/ui/AudioDirector';
import EasterEgg from '@/components/ui/EasterEgg';
import GiftOverlay from '@/components/ui/GiftOverlay';
import IntroOverlay from '@/components/ui/IntroOverlay';
import PhaseVeil from '@/components/ui/PhaseVeil';
import PhotoPreloader from '@/components/ui/PhotoPreloader';
import { FloatingSoundButton } from '@/components/ui/SoundButton';
import StarHud from '@/components/ui/StarHud';
import StarNavBar from '@/components/ui/StarNavBar';

export default function Home() {
  return (
    <main className="experience-root">
      <ExperienceCanvas />
      <IntroOverlay />
      <StarHud />
      <StarNavBar />
      <GiftOverlay />
      <AudioDirector />
      <FloatingSoundButton />
      <PhotoPreloader />
      <PhotoOverlay />
      <EasterEgg />
      <PhaseVeil />
    </main>
  );
}
