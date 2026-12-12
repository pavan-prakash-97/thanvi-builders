import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { LineReveal } from './Primitives';
import { materialWords } from '../data/site';

const ease = [0.22, 1, 0.36, 1];

function formatTime(seconds) {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  return `00:${String(Math.min(59, Math.floor(safe))).padStart(2, '0')}`;
}

export default function Hero({ active = true }) {
  const reduce = useReducedMotion();
  const animate = active || reduce;
  const trackRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const timeRef = useRef(null);
  const [duration, setDuration] = useState(24);
  const [videoReady, setVideoReady] = useState(false);
  const [isMobileView, setIsMobileView] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 760px), (pointer: coarse)').matches
      : false,
  );

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px), (pointer: coarse)');
    const onChange = (event) => setIsMobileView(event.matches);
    setIsMobileView(query.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (isMobileView) return undefined;

    const track = trackRef.current;
    const video = videoRef.current;
    if (!track || !video) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let durationTime = 24;
    let pendingTime = 0;
    let seeking = false;
    let ticking = false;
    let frame = 0;
    let lastSecond = -1;

    video.pause();

    const applySeek = () => {
      if (reduced || seeking || video.readyState < 2) return;
      if (Math.abs(video.currentTime - pendingTime) < 0.025) return;
      seeking = true;
      try {
        video.currentTime = pendingTime;
      } catch {
        seeking = false;
      }
    };

    const update = () => {
      ticking = false;
      const range = track.offsetHeight - window.innerHeight;
      const rect = track.getBoundingClientRect();
      const raw = range > 0 ? Math.min(Math.max(-rect.top / range, 0), 1) : 0;
      // Complete the film just before the hero unpins, then hold its final frame.
      const progress = Math.min(raw / 0.94, 1);
      pendingTime = reduced ? 0 : progress * durationTime;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      const second = Math.floor(pendingTime);
      if (timeRef.current && second !== lastSecond) {
        timeRef.current.textContent = formatTime(pendingTime);
        lastSecond = second;
      }

      applySeek();
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      frame = requestAnimationFrame(update);
    };

    const onMetadata = () => {
      durationTime = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 24;
      setDuration(durationTime);
      requestUpdate();
    };

    const onLoadedData = () => {
      setVideoReady(true);
      requestUpdate();
    };

    const onSeeking = () => {
      seeking = true;
    };

    const onSeeked = () => {
      seeking = false;
      applySeek();
    };

    video.addEventListener('loadedmetadata', onMetadata);
    video.addEventListener('loadeddata', onLoadedData);
    video.addEventListener('seeking', onSeeking);
    video.addEventListener('seeked', onSeeked);
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    if (video.readyState >= 1) {
      onMetadata();
    } else {
      setDuration(durationTime);
      requestUpdate();
    }
    if (video.readyState >= 2) {
      setVideoReady(true);
    }

    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener('loadedmetadata', onMetadata);
      video.removeEventListener('loadeddata', onLoadedData);
      video.removeEventListener('seeking', onSeeking);
      video.removeEventListener('seeked', onSeeked);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [isMobileView]);

  useEffect(() => {
    if (!isMobileView) return undefined;

    const track = trackRef.current;
    const video = videoRef.current;
    if (!video) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let durationTime = 24;
    let frame = 0;
    let inView = true;
    let lastSecond = -1;

    video.pause();
    video.loop = true;
    video.muted = true;
    video.playsInline = true;

    const updateUi = () => {
      durationTime = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 24;
      const progress = Math.min(video.currentTime / durationTime, 1);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      const second = Math.floor(video.currentTime);
      if (timeRef.current && second !== lastSecond) {
        timeRef.current.textContent = formatTime(video.currentTime);
        lastSecond = second;
      }
    };

    const removeGestureListeners = () => {
      document.removeEventListener('touchstart', playVideo);
      document.removeEventListener('pointerdown', playVideo);
    };

    const playVideo = () => {
      if (reduced) return;
      const promise = video.play();
      if (promise?.then) {
        promise.then(removeGestureListeners).catch(() => {});
      }
    };

    const onMetadata = () => {
      durationTime = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 24;
      setDuration(durationTime);
      updateUi();
    };

    const onLoadedData = () => {
      setVideoReady(true);
      updateUi();
    };

    const tick = () => {
      if (!inView) {
        frame = 0;
        return;
      }
      updateUi();
      frame = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          playVideo();
          startLoop();
        } else {
          video.pause();
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );

    if (track) observer.observe(track);
    video.addEventListener('loadedmetadata', onMetadata);
    video.addEventListener('loadeddata', onLoadedData);
    video.addEventListener('canplay', playVideo);
    document.addEventListener('touchstart', playVideo, { passive: true });
    document.addEventListener('pointerdown', playVideo, { passive: true });

    try {
      video.currentTime = 0;
    } catch {
      // Ignore seeks before metadata is ready.
    }

    if (video.readyState >= 1) onMetadata();
    if (video.readyState >= 2) setVideoReady(true);
    updateUi();
    startLoop();
    playVideo();

    return () => {
      stopLoop();
      observer.disconnect();
      video.pause();
      video.loop = false;
      video.removeEventListener('loadedmetadata', onMetadata);
      video.removeEventListener('loadeddata', onLoadedData);
      video.removeEventListener('canplay', playVideo);
      removeGestureListeners();
    };
  }, [isMobileView]);

  const fade = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    animate: animate ? { opacity: 1, y: 0 } : {},
    transition: { duration: 0.85, delay, ease },
  });

  return (
    <section className="hero-track" id="home" ref={trackRef} aria-label="THANVI Builders and Developers">
      <div className={`hero ${videoReady ? 'is-video-ready' : ''}`}>
        <div className="hero__backdrop" aria-hidden="true">
          <div className="hero__radial" />
          <div className="hero__grid" />
        </div>

        <div className="hero__media" aria-hidden="true">
          <video
            ref={videoRef}
            className="hero__video"
            poster="/videos/hero-construction-v2-poster.webp"
            preload="auto"
            muted
            playsInline
            autoPlay={isMobileView && !reduce}
            loop={isMobileView}
            disablePictureInPicture
            tabIndex={-1}
          >
            <source src="/videos/hero-construction-v2.mp4" type="video/mp4" />
          </video>
          <div className="hero__vignette" />
          <div className="hero__noise" />
          <div className="hero__film-frame">
            <span>REC / 01</span>
            <span>1280 × 720 / 24 FPS</span>
          </div>
        </div>

        <div className="hero__rail hero__rail--left" aria-hidden="true">
          <span>THANVI / BUILDERS &amp; DEVELOPERS</span>
          <span className="hero__rail-line" />
          <span>ARCHITECTURAL WORKS</span>
        </div>
        <div className="hero__rail hero__rail--right" aria-hidden="true">
          <span>CONSTRUCTION FILM</span>
          <span className="hero__rail-line" />
          <span>SCROLL / PLAY</span>
        </div>

        <div className="hero__content page-pad">
          <motion.div className="hero__eyebrow" {...fade(0.08)}>
            <span className="hero__eyebrow-line" />
            <span>Architecture · Construction · Development</span>
            <span className="hero__eyebrow-index">001</span>
          </motion.div>

          <h1 className="hero__title">
            <LineReveal active={animate} delay={0.12}>
              BUILDING DREAMS.
            </LineReveal>
            <LineReveal active={animate} delay={0.24} className="hero__title-line2">
              CREATING <em>LANDMARKS.</em>
            </LineReveal>
          </h1>

          <div className="hero__lower">
            <motion.div className="hero__copy" {...fade(0.45)}>
              <span className="hero__mini-label">A PRACTICE BUILT ON PRECISION</span>
              <p>
                Crafting spaces with strength, precision, and architectural excellence. We transform
                visions into lasting landmarks.
              </p>
            </motion.div>

            <motion.div className="hero__actions" {...fade(0.56)}>
              <a className="btn btn--solid" href="#projects" data-cursor="view">
                <span>Explore Our Projects</span>
                <span className="btn__icon">
                  <ArrowUpRight size={17} strokeWidth={1.4} />
                </span>
              </a>
              <a className="btn btn--ghost-light" href="#contact">
                <span>Get In Touch</span>
                <span className="btn__icon">
                  <ArrowUpRight size={17} strokeWidth={1.4} />
                </span>
              </a>
            </motion.div>
          </div>

          <motion.div className="hero__bottom" {...fade(0.72)}>
            <a href="#about" className="hero__scroll">
              <span className="hero__scroll-circle">
                <ArrowDown size={16} strokeWidth={1.4} />
              </span>
              <span>SCROLL TO {isMobileView ? 'EXPLORE' : 'PLAY FILM'}</span>
            </a>

            <div
              className="hero__film"
              aria-label={isMobileView ? 'Looping construction film' : 'Scroll-controlled construction film'}
            >
              <span className="hero__film-label">
                <i className={videoReady ? 'is-ready' : ''} aria-hidden="true" />
                CONSTRUCTION FILM / 01
              </span>
              <span className="hero__film-track" aria-hidden="true">
                <span ref={progressRef} className="hero__film-fill" />
              </span>
              <span className="hero__film-time" ref={timeRef}>
                00:00
              </span>
              <span className="hero__film-duration">
                {isMobileView ? '/ LOOP' : `/ ${formatTime(duration)}`}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function MaterialRibbon() {
  const words = [...materialWords, ...materialWords];
  return (
    <div className="ribbon" aria-label="Material and design values">
      <div className="ribbon__track" aria-hidden="true">
        {words.map((word, index) => (
          <span className="ribbon__item" key={`${word}-${index}`}>
            <span className={index % 3 === 1 ? 'ribbon__serif' : ''}>{word}</span>
            <span className="ribbon__dot">•</span>
          </span>
        ))}
      </div>
      <span className="ribbon__edge ribbon__edge--left" aria-hidden="true" />
      <span className="ribbon__edge ribbon__edge--right" aria-hidden="true" />
    </div>
  );
}
