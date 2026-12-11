import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Eyebrow, Reveal } from './Primitives';

const CtaScene = lazy(() => import('./CtaScene'));

export default function CTA() {
  const sectionRef = useRef(null);
  const [showScene, setShowScene] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (!('IntersectionObserver' in window)) {
      setShowScene(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShowScene(true);
          observer.disconnect();
        }
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="cta" id="start" ref={sectionRef}>
      <div className="cta__bg" aria-hidden="true">
        <div className="cta__grid" />
        <div className="cta__glow" />
        <div className="section-grain" />
      </div>
      <div className="cta__canvas" aria-hidden="true">
        {showScene && (
          <Suspense fallback={null}>
            <CtaScene />
          </Suspense>
        )}
      </div>
      <div className="cta__veil" aria-hidden="true" />

      <div className="page-pad cta__inner">
        <Reveal className="cta__eyebrow">
          <Eyebrow light>06 / Start a Project</Eyebrow>
        </Reveal>

        <Reveal as="h2" className="cta__title display display--light" delay={0.04}>
          LET'S BUILD
          <br />
          SOMETHING
          <br />
          <em>EXTRAORDINARY.</em>
        </Reveal>

        <div className="cta__lower">
          <Reveal className="cta__copy" delay={0.12}>
            <p>
              Have a vision for your next project? Let's bring it to life with quality, precision,
              and excellence.
            </p>
            <span className="cta__note">A conversation first. No obligation.</span>
          </Reveal>

          <Reveal className="cta__actions" delay={0.18}>
            <a className="btn btn--solid" href="#contact">
              <span>Start Your Project</span>
              <span className="btn__icon">
                <ArrowUpRight size={17} strokeWidth={1.4} />
              </span>
            </a>
            <a className="btn btn--ghost-light" href="#contact">
              <span>Contact Us</span>
              <span className="btn__icon">
                <ArrowUpRight size={17} strokeWidth={1.4} />
              </span>
            </a>
          </Reveal>
        </div>

        <div className="cta__footer">
          <span>THANVI / BUILDERS &amp; DEVELOPERS</span>
          <span className="cta__footer-line" aria-hidden="true" />
          <span>BUILT WITH INTENT. MADE TO LAST.</span>
        </div>
      </div>
    </section>
  );
}
