import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { toAvif } from './Primitives';

/**
 * The About film lockup: the looping construction film, an inset card that
 * shows `inset` (image and label) and the rotating THANVI stamp.
 */
export default function AboutFilmLockup({ inset }) {
  const ownRef = useRef(null);
  const videoRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ownRef,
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
        if (entry.isIntersecting && !reduced) {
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

  return (
    <div className="about__media-lockup" ref={ownRef}>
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
          aria-hidden="true"
        >
          <source src="/videos/about-process.mp4" type="video/mp4" />
        </video>
        <span className="about__image-index">
          <i aria-hidden="true" />
          FILM / LOOP
        </span>
      </motion.div>

      <motion.div className="about__inset" style={{ y: insetY }}>
        <picture>
          <source type="image/avif" srcSet={toAvif(inset.srcSet)} sizes="(max-width: 900px) 44vw, 18vw" />
          <img
            src={inset.src}
            srcSet={inset.srcSet}
            sizes="(max-width: 900px) 44vw, 18vw"
            alt={inset.alt}
            loading="lazy"
            decoding="async"
          />
        </picture>
        <span>{inset.label}</span>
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
            <textPath href="#stamp-circle">THANVI · BUILT WITH INTENT · BUILT TO LAST ·</textPath>
          </text>
        </svg>
        <span>TB</span>
      </div>
    </div>
  );
}
