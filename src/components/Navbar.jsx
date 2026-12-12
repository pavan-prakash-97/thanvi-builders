import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { navLinks, contact } from '../data/site';
import { BrandLockup } from './Brand';
import { scrollToTarget, startScroll, stopScroll } from '../lib/scroll';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const hero = document.querySelector('.hero-track');
      const heroEnd = hero
        ? hero.offsetTop + hero.offsetHeight - window.innerHeight
        : 42;
      setScrolled(window.scrollY > Math.max(42, heroEnd - 8));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      startScroll();
      document.body.classList.remove('menu-open');
      return;
    }
    stopScroll();
    document.body.classList.add('menu-open');
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('menu-open');
    };
  }, [open]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1025px)');
    const onChange = (event) => {
      if (event.matches) setOpen(false);
    };
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  const go = (event, href) => {
    event.preventDefault();
    setOpen(false);
    window.setTimeout(() => scrollToTarget(href), open ? 420 : 0);
  };

  return (
    <>
      <header className={`nav ${scrolled ? 'nav--solid' : ''} ${open ? 'nav--open' : ''}`}>
        <div className="nav__inner">
          <a className="nav__brand" href="#home" onClick={(event) => go(event, '#home')} aria-label="THANVI Builders and Developers — home">
            <BrandLockup light={!scrolled || open} />
          </a>

          <nav className="nav__links" aria-label="Primary navigation">
            {navLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => go(event, link.href)}
                className="nav__link"
              >
                <span className="nav__link-index">0{index + 1}</span>
                <span className="nav__link-text">{link.label}</span>
              </a>
            ))}
          </nav>

          <div className="nav__actions">
            <div className="nav__design-switch" role="group" aria-label="Choose design version">
              <span className="nav__design-option is-active" aria-current="page">
                Original
              </span>
              <a
                className="nav__design-option"
                href="/?view=redesign"
                target="_blank"
                rel="noreferrer"
                title="Open the new design in a new tab"
              >
                New
                <ArrowUpRight size={9} strokeWidth={1.5} />
              </a>
            </div>
            <button
              type="button"
              className={`nav__burger ${open ? 'is-open' : ''}`}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <div className="nav__progress" aria-hidden="true" />
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="menu__grain" aria-hidden="true" />
            <div className="menu__inner">
              <div className="menu__topline">
                <span>Navigation</span>
                <span>THANVI / 2026</span>
              </div>
              <nav className="menu__links" aria-label="Mobile navigation">
                {navLinks.map((link, index) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={(event) => go(event, link.href)}
                    initial={reduce ? false : { y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{
                      delay: 0.15 + index * 0.055,
                      duration: 0.7,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <span className="menu__num">0{index + 1}</span>
                    <span>{link.label}</span>
                    <ArrowUpRight size={22} strokeWidth={1} />
                  </motion.a>
                ))}
                <motion.a
                  href="/?view=redesign"
                  target="_blank"
                  rel="noreferrer"
                  initial={reduce ? false : { y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.15 + navLinks.length * 0.055,
                    duration: 0.7,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <span className="menu__num">0{navLinks.length + 1}</span>
                  <span>New Vision</span>
                  <ArrowUpRight size={22} strokeWidth={1} />
                </motion.a>
              </nav>
              <div className="menu__footer">
                <div>
                  <span className="menu__label">Begin a conversation</span>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </div>
                <div>
                  <span className="menu__label">Studio</span>
                  <p>{contact.address}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
