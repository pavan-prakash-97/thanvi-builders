import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { Eyebrow, Picture, Reveal } from './Primitives';
import { values } from '../data/site';

export default function About() {
  const ref = useRef(null);
  const videoRef = useRef(null);
  const userPaused = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-5%', '7%']);
  const insetY = useTransform(scrollYProgress, [0, 1], ['8%', '-8%']);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !reduced && !userPaused.current) {
          const promise = video.play();
          if (promise?.catch) promise.catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      userPaused.current = false;
      const promise = video.play();
      if (promise?.catch) promise.catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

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
            <div className="about__media-lockup">
              <motion.div className="about__image-frame" style={{ y: imageY }}>
                <video
                  ref={videoRef}
                  className="about__video"
                  poster="/videos/about-process-poster.webp"
                  preload="metadata"
                  muted
                  loop
                  playsInline
                  disablePictureInPicture
                  aria-label="THANVI construction time-lapse from site preparation to completed home"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                >
                  <source src="/videos/about-process.mp4" type="video/mp4" />
                </video>
                <span className="about__image-index">
                  <i aria-hidden="true" />
                  FILM / LOOP
                </span>
                <button
                  type="button"
                  className="about__video-control"
                  onClick={toggleVideo}
                  aria-label={isPlaying ? 'Pause About video' : 'Play About video'}
                >
                  {isPlaying ? (
                    <Pause size={13} strokeWidth={1.6} />
                  ) : (
                    <Play size={13} strokeWidth={1.6} />
                  )}
                </button>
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
