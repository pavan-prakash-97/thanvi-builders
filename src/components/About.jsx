import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Eyebrow, Picture, Reveal } from './Primitives';
import { values } from '../data/site';

export default function About() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-5%', '7%']);
  const insetY = useTransform(scrollYProgress, [0, 1], ['8%', '-8%']);

  return (
    <section className="section about" id="about" ref={ref}>
      <div className="section-grain" aria-hidden="true" />
      <div className="page-pad">
        <div className="section-head about__head">
          <Reveal className="section-head__left">
            <Eyebrow>01 / About Us</Eyebrow>
          </Reveal>
          <Reveal className="section-head__right" delay={0.1}>
            <p className="section-kicker">
              A construction and development practice with a quiet obsession for how things are
              made.
            </p>
          </Reveal>
        </div>

        <div className="about__grid">
          <div className="about__visual">
            <motion.div className="about__image-frame" style={{ y: imageY }}>
              <Picture
                name="about-construction"
                alt="Construction team reviewing the progress of a concrete structure"
                sizes="(max-width: 900px) 90vw, 46vw"
              />
              <span className="about__image-index">FIG. 01</span>
            </motion.div>

            <motion.div className="about__inset" style={{ y: insetY }}>
              <Picture
                name="detail-concrete"
                alt="Abstract architectural detail of a concrete and glass facade"
                sizes="(max-width: 900px) 44vw, 18vw"
              />
              <span>MATERIAL STUDY / CONCRETE</span>
            </motion.div>

            <div className="about__stamp" aria-hidden="true">
              <svg viewBox="0 0 110 110">
                <defs>
                  <path
                    id="stamp-circle"
                    d="M 55,55 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"
                  />
                </defs>
                <text>
                  <textPath href="#stamp-circle">
                    THANVI · BUILT WITH INTENT · BUILT TO LAST ·
                  </textPath>
                </text>
              </svg>
              <span>TB</span>
            </div>
          </div>

          <div className="about__content">
            <Reveal as="h2" className="display about__title">
              <span>BUILDING TRUST.</span>
              <em>SHAPING THE FUTURE.</em>
            </Reveal>

            <Reveal className="about__lead" delay={0.08}>
              <p>
                At THANVI BUILDERS &amp; DEVELOPERS, we believe that every structure tells a
                story. Our commitment to quality construction, thoughtful design, and reliable
                execution helps transform ideas into spaces built to last.
              </p>
            </Reveal>

            <Reveal className="about__body" delay={0.14}>
              <p>
                We work at the intersection of architecture, engineering, and craft — bringing one
                accountable team to every stage, from the first line drawn to the final detail
                placed. The result is space with clarity, permanence, and a sense of purpose.
              </p>
            </Reveal>

            <div className="about__values">
              {values.map((value, index) => (
                <Reveal className="about__value" key={value.number} delay={0.08 + index * 0.06}>
                  <div className="about__value-top">
                    <span className="about__value-number">{value.number}</span>
                    <ArrowUpRight size={14} strokeWidth={1.3} />
                  </div>
                  <h3>{value.title}</h3>
                  <p>{value.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <Reveal className="about__philosophy">
          <span className="about__philosophy-mark">“</span>
          <p>
            We do not build simply to occupy space. We build to give it <em>meaning.</em>
          </p>
          <span className="about__philosophy-note">THE THANVI PHILOSOPHY</span>
        </Reveal>
      </div>
    </section>
  );
}
