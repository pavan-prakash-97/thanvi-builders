import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BrandLockup } from './Brand';

export default function Intro({ onReveal, onDone }) {
  const [count, setCount] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) {
      onReveal();
      onDone();
      return undefined;
    }

    let start = null;
    let frame = 0;
    const duration = 1450;
    const tick = (time) => {
      if (start === null) start = time;
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * 100));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const revealTimer = window.setTimeout(onReveal, 1400);
    const doneTimer = window.setTimeout(onDone, 2100);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(revealTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone, onReveal, reduce]);

  return (
    <motion.div
      className="intro"
      initial="initial"
      animate="visible"
      exit="exit"
      aria-hidden="true"
    >
      <motion.div
        className="intro__panel intro__panel--top"
        variants={{
          initial: { y: 0 },
          visible: { y: 0 },
          exit: { y: '-100%', transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } },
        }}
      />
      <motion.div
        className="intro__panel intro__panel--bottom"
        variants={{
          initial: { y: 0 },
          visible: { y: 0 },
          exit: { y: '100%', transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } },
        }}
      />
      <motion.div
        className="intro__content"
        variants={{
          initial: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 0.6 } },
          exit: { opacity: 0, y: -18, transition: { duration: 0.35 } },
        }}
      >
        <div className="intro__brand">
          <BrandLockup light />
          <span className="intro__tagline">ARCHITECTURE / CONSTRUCTION / DEVELOPMENT</span>
        </div>
        <div className="intro__bottom">
          <div className="intro__line">
            <span>PREPARING THE EXPERIENCE</span>
            <span>{String(count).padStart(3, '0')}</span>
          </div>
          <div className="intro__bar">
            <motion.span style={{ scaleX: count / 100 }} />
          </div>
          <div className="intro__meta">
            <span>CONCRETE / FORM / FUTURE</span>
            <span>EDITION / 2026</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
