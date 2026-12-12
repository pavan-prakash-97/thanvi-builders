import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Intro from './components/Intro';
import Hero, { MaterialRibbon } from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Projects from './components/Projects';
import WhyChooseUs from './components/WhyChooseUs';
import Process from './components/Process';
import CTA from './components/CTA';
import Contact from './components/Contact';
import Footer from './components/Footer';
import RedesignPage from './components/RedesignPage';
import { Cursor, ScrollProgress } from './components/Chrome';
import { initSmoothScroll } from './lib/scroll';

function getInitialIntroState() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.sessionStorage.getItem('thanvi-intro-seen') === '1') return false;
  } catch {
    // Storage can be unavailable in private contexts.
  }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function OriginalSite() {
  const [showIntro, setShowIntro] = useState(getInitialIntroState);
  const [introDone, setIntroDone] = useState(() => !getInitialIntroState());

  useEffect(() => {
    const cleanup = initSmoothScroll();
    return cleanup;
  }, []);

  useEffect(() => {
    document.body.classList.toggle('intro-active', showIntro);
    return () => document.body.classList.remove('intro-active');
  }, [showIntro]);

  const revealSite = useCallback(() => {
    setIntroDone(true);
  }, []);

  const finishIntro = useCallback(() => {
    setShowIntro(false);
    setIntroDone(true);
    try {
      window.sessionStorage.setItem('thanvi-intro-seen', '1');
    } catch {
      // Ignore storage restrictions.
    }
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ScrollProgress />
      <Cursor />
      <AnimatePresence>
        {showIntro && <Intro key="intro" onReveal={revealSite} onDone={finishIntro} />}
      </AnimatePresence>
      <Navbar />
      <main id="main">
        <Hero active={introDone} />
        <MaterialRibbon />
        <About />
        <Services />
        <Projects />
        <WhyChooseUs />
        <Process />
        <CTA />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const isRedesign =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('view') === 'redesign';

  return isRedesign ? <RedesignPage /> : <OriginalSite />;
}
