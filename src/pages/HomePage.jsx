import Hero from '../components/Hero';
import News from '../components/News';
import Vision from '../components/Vision';
import Services from '../components/Services';
import Steps from '../components/Steps';
import Feedback from '../components/Feedback';
import Social from '../components/Social';
import CorruptionCta from '../components/corruption/CorruptionCta';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function HomePage() {
  useDocumentTitle();
  return (
    <>
      <Hero />
      <Vision />
      <News />
      <Services />
      <Steps />
      <CorruptionCta variant="home" />
      <Feedback />
      <Social />
    </>
  );
}
