import Hero from '../components/Hero';
import News from '../components/News';
import Vision from '../components/Vision';
import Services from '../components/Services';
import Steps from '../components/Steps';
import Feedback from '../components/Feedback';
import Social from '../components/Social';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function HomePage() {
  useDocumentTitle();
  return (
    <>
      <Hero />
      <News />
      <Vision />
      <Services />
      <Steps />
      <Feedback />
      <Social />
    </>
  );
}
