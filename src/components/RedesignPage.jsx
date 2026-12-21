import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { Picture, toAvif } from './Primitives';
import AboutFilmLockup from './AboutFilmLockup';
import BeforeAfter from './BeforeAfter';
import BuildWordmark from './BuildWordmark';
import {
  rdContact,
  rdCoreValues,
  rdFilmEndInset,
  rdMission,
  rdProcess,
  rdServices,
  rdWhyUs,
  rdWorkProjects,
} from '../data/redesign';
import '../styles/redesign.css';

// Responsive image sets. Each WebP has a same-size AVIF twin (see toAvif).
const RD_HERO_SRCSET =
  '/images/in-hero-bengaluru-night-960.webp 960w, /images/in-hero-bengaluru-night-1600.webp 1600w, /images/in-hero-bengaluru-night-2400.webp 2400w, /images/in-hero-bengaluru-night-3200.webp 3200w, /images/in-hero-bengaluru-night-3840.webp 3840w';
const RD_COMMITMENT_SRCSET =
  '/images/rd-commitment-stair-960.webp 960w, /images/rd-commitment-stair-1600.webp 1600w, /images/rd-commitment-stair-2400.webp 2400w, /images/rd-commitment-stair-3200.webp 3200w';
const RD_FEATURE_SRCSET =
  '/images/in-feature-residence-960.webp 960w, /images/in-feature-residence-1600.webp 1600w, /images/in-feature-residence-2400.webp 2400w, /images/in-feature-residence-3200.webp 3200w, /images/in-feature-residence-4000.webp 4000w, /images/in-feature-residence-5749.webp 5749w';


const navItems = [
  { label: 'Home', href: '#rd-home' },
  { label: 'About Us', href: '#rd-about' },
  { label: 'Services', href: '#rd-services' },
  { label: 'Projects', href: '#rd-project' },
  { label: 'Contact', href: '#rd-contact' },
];

const stats = [
  { value: '6,480', suffix: 'sqft', label: 'Floor Area' },
  { value: '5', suffix: '', label: 'Bedrooms' },
  { value: '6', suffix: '', label: 'Bathrooms' },
  { value: '3', suffix: '', label: 'Car Parking' },
];

function useRedesignPage() {
  useEffect(() => {
    const body = document.body;
    const html = document.documentElement;
    const root = document.getElementById('root');
    const previousTitle = document.title;
    const previousTheme = document.querySelector('meta[name="theme-color"]')?.getAttribute('content');

    body.classList.add('rd-mode');
    html.classList.add('rd-active');
    document.title = 'THANVI Builders & Developers | Building Excellence. Creating Landmarks.';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#080808');
    if (root) root.style.background = '#080808';

    const nodes = Array.from(document.querySelectorAll('.rd-reveal'));
    nodes.forEach((node) => node.classList.add('rd-reveal--ready'));

    let observer;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -7% 0px' },
      );
      nodes.forEach((node) => observer.observe(node));
    } else {
      nodes.forEach((node) => node.classList.add('is-visible'));
    }

    return () => {
      observer?.disconnect();
      body.classList.remove('rd-mode');
      body.classList.remove('rd-menu-open');
      html.classList.remove('rd-active');
      document.title = previousTitle;
      if (previousTheme) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', previousTheme);
      if (root) root.style.background = '';
    };
  }, []);
}

function RedesignNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('rd-menu-open', open);
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('rd-menu-open');
    };
  }, [open]);

  return (
    <>
      <header className={`rd-nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
        <div className="rd-nav__inner">
          <a className="rd-brand" href="#rd-home" aria-label="THANVI Builders and Developers — home">
            THANVI Builders &amp; Developers
          </a>

          <nav className="rd-nav__links" aria-label="Main navigation">
            {navItems.map((item) => (
              <a key={item.label} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="rd-nav__actions">
            <button
              type="button"
              className={`rd-burger ${open ? 'is-open' : ''}`}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="rd-mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={18} strokeWidth={1.3} /> : <Menu size={19} strokeWidth={1.3} />}
            </button>
          </div>
        </div>
        <span className="rd-nav__rule" aria-hidden="true" />
      </header>

      <div id="rd-mobile-menu" className={`rd-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="rd-menu__top">
          <span>THANVI / BUILDERS &amp; DEVELOPERS</span>
          <span>MENU / 01—05</span>
        </div>
        <nav aria-label="Mobile navigation">
          {navItems.map((item, index) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              <span>0{index + 1}</span>
              {item.label}
              <ArrowUpRight size={18} strokeWidth={1.1} />
            </a>
          ))}
        </nav>
        <div className="rd-menu__foot">
          <p>{rdContact.location}</p>
          <a href="#rd-contact" onClick={() => setOpen(false)}>
            Start a conversation
          </a>
        </div>
      </div>
    </>
  );
}

function RedesignReveal({ children, className = '', delay = 0 }) {
  return (
    <div className={`rd-reveal ${className}`.trim()} style={{ '--rd-delay': `${delay}ms` }}>
      {children}
    </div>
  );
}

function RedesignSectionHead({ index, label, title, body, id }) {
  return (
    <>
      <RedesignReveal className="rd-sec-head">
        <p className="rd-kicker">
          <span>{index}</span>
          {label}
        </p>
        <div className="rd-sec-head__main">
          <h2 id={id}>{title}</h2>
          {body && <p className="rd-sec-head__body">{body}</p>}
        </div>
      </RedesignReveal>
      <span className="rd-rule rd-sec-rule" aria-hidden="true" />
    </>
  );
}

export default function RedesignPage() {
  useRedesignPage();

  return (
    <div className="rd-page">
      <a className="rd-skip" href="#rd-main">
        Skip to content
      </a>
      <RedesignNav />

      <main id="rd-main">
        <section className="rd-hero" id="rd-home" aria-labelledby="rd-hero-title">
          <div className="rd-hero__media" aria-hidden="true">
            <picture>
              {/* Phones in portrait get a native-pixel portrait crop instead of the 3840px landscape file. */}
              <source
                media="(max-width: 700px) and (orientation: portrait)"
                type="image/avif"
                srcSet="/images/in-hero-bengaluru-night-m-480.avif 480w, /images/in-hero-bengaluru-night-m-800.avif 800w, /images/in-hero-bengaluru-night-m-1137.avif 1137w"
                sizes="100vw"
              />
              <source
                media="(max-width: 700px) and (orientation: portrait)"
                srcSet="/images/in-hero-bengaluru-night-m-480.webp 480w, /images/in-hero-bengaluru-night-m-800.webp 800w, /images/in-hero-bengaluru-night-m-1137.webp 1137w"
                sizes="100vw"
              />
              <source
                type="image/avif"
                srcSet={toAvif(RD_HERO_SRCSET)}
                sizes="max(107vw, 190vh)"
              />
              <img
                src="/images/in-hero-bengaluru-night-2400.webp"
                srcSet={RD_HERO_SRCSET}
                sizes="max(107vw, 190vh)"
                width="3840"
                height="2160"
                alt=""
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <div className="rd-hero__veil" aria-hidden="true" />

          <div className="rd-hero__content">
            <p className="rd-hero__eyebrow">
              <span aria-hidden="true" />
              Building Excellence. Creating Landmarks.
              <span aria-hidden="true" />
            </p>
            <h1 id="rd-hero-title">
              <span>Building the Future.</span>
              <em>One Strong Foundation at a Time.</em>
            </h1>
            <p className="rd-hero__note">
              At Thanvi Builders &amp; Developers, we believe every great structure begins with a
              strong vision and an even stronger foundation. We are committed to delivering
              quality-driven construction and development solutions through thoughtful planning,
              engineering excellence and uncompromising standards.
            </p>
            <div className="rd-hero__actions">
              <a className="rd-button rd-button--solid" href="#rd-project">
                Explore Our Projects
                <ArrowUpRight size={16} strokeWidth={1.2} aria-hidden="true" />
              </a>
              <a className="rd-button" href="#rd-contact">
                Get In Touch
                <ArrowUpRight size={16} strokeWidth={1.2} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="rd-hero__foot">
            <a href="#rd-about">
              <ArrowDown size={13} strokeWidth={1.3} aria-hidden="true" />
              Who we are
            </a>
          </div>
        </section>

        <section className="rd-about rd-section" id="rd-about" aria-labelledby="rd-about-title">
          <div className="rd-wrap">
            <RedesignSectionHead
              index="01"
              label="About Us"
              id="rd-about-title"
              title={
                <>
                  Building with purpose.
                  <br />
                  Delivering with precision.
                </>
              }
              body="Spaces and structures that combine functionality, durability and modern design."
            />

            <div className="rd-about__grid">
              <RedesignReveal className="rd-about__visual">
                <AboutFilmLockup inset={rdFilmEndInset} />
              </RedesignReveal>

              <div className="rd-about__copy">
                <RedesignReveal>
                  <p className="rd-about__eyebrow">Creating Structures. Building Trust. Shaping Tomorrow.</p>
                  <p className="rd-about__lead">
                    Quality workmanship, innovative thinking and professional execution, for
                    spaces that serve people and communities for generations.
                  </p>
                </RedesignReveal>

                <div className="rd-values">
                  <RedesignReveal className="rd-value">
                    <span className="rd-value__number">OUR VISION</span>
                    <p className="rd-value__text">
                      To become a trusted name in construction and development.
                    </p>
                  </RedesignReveal>
                  <RedesignReveal className="rd-value" delay={70}>
                    <span className="rd-value__number">OUR MISSION</span>
                    <ul className="rd-mission">
                      {rdMission.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </RedesignReveal>
                </div>

                <RedesignReveal className="rd-core" delay={100}>
                  <span className="rd-core__label">OUR CORE VALUES</span>
                  <ul className="rd-core__list">
                    {rdCoreValues.map((value) => (
                      <li key={value}>{value}</li>
                    ))}
                  </ul>
                </RedesignReveal>

                <RedesignReveal className="rd-about__cta" delay={120}>
                  <a className="rd-text-link" href="#rd-services">
                    Explore our services
                    <ArrowUpRight size={15} strokeWidth={1.2} aria-hidden="true" />
                  </a>
                </RedesignReveal>
              </div>
            </div>

            <RedesignReveal className="rd-commitment">
              <div className="rd-commitment__media" aria-hidden="true">
                <picture>
                  <source type="image/avif" srcSet={toAvif(RD_COMMITMENT_SRCSET)} sizes="100vw" />
                  <img
                    src="/images/rd-commitment-stair-1600.webp"
                    srcSet={RD_COMMITMENT_SRCSET}
                    sizes="100vw"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
              <span className="rd-commitment__marks" aria-hidden="true" />

              <div className="rd-commitment__copy">
                <p className="rd-commitment__kicker">Our Commitment</p>
                <h3 className="rd-commitment__title">
                  <span className="rd-commitment__line">
                    <span>Quality in every detail.</span>
                  </span>
                  <span className="rd-commitment__line">
                    <em>Strength in every structure.</em>
                  </span>
                </h3>
                <p className="rd-commitment__body">
                  Attention to detail and responsible planning, for structures that stand strong.
                </p>
              </div>

              <ol className="rd-commitment__pillars">
                {['Attention to detail', 'Responsible planning', 'Structures that stand strong'].map(
                  (pillar, index) => (
                    <li key={pillar} style={{ '--rd-i': index }}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {pillar}
                    </li>
                  ),
                )}
              </ol>
            </RedesignReveal>
          </div>
        </section>

        <section
          className="rd-services rd-section"
          id="rd-services"
          aria-labelledby="rd-services-title"
        >
          <div className="rd-wrap">
            <RedesignSectionHead
              index="02"
              label="Our Services"
              id="rd-services-title"
              title={
                <>
                  Comprehensive construction
                  <br />
                  &amp; development solutions.
                </>
              }
            />

            <div className="rd-services__grid">
              {rdServices.map((service, index) => (
                <RedesignReveal className="rd-service" delay={index * 55} key={service.number}>
                  <Picture
                    name={service.image}
                    alt=""
                    className="rd-service__image"
                    sizes="(max-width: 700px) 100vw, (max-width: 900px) 50vw, 33vw"
                  />
                  <span className="rd-service__shade" aria-hidden="true" />
                  <div className="rd-service__top">
                    <span>{service.number}</span>
                    <ArrowUpRight size={14} strokeWidth={1.1} aria-hidden="true" />
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </RedesignReveal>
              ))}
            </div>
          </div>
        </section>

        <section className="rd-project" id="rd-project" aria-labelledby="rd-project-title">
          <div className="rd-wrap">
            <RedesignSectionHead
              index="03"
              label="Our Projects"
              id="rd-project-title"
              title={
                <>
                  Every project begins
                  <br />
                  with a vision.
                </>
              }
              body="At Thanvi Builders & Developers, we believe every development represents an opportunity to create something meaningful. Our project portfolio will showcase our construction capabilities, development approach and commitment to quality."
            />
          </div>

          <div className="rd-wrap">
            <div className="rd-project__feature">
              <RedesignReveal className="rd-project__media">
                <picture>
                  <source type="image/avif" srcSet={toAvif(RD_FEATURE_SRCSET)} sizes="(max-width: 700px) 100vw, 140vw" />
                  <img
                    src="/images/in-feature-residence-2400.webp"
                    srcSet={RD_FEATURE_SRCSET}
                    sizes="(max-width: 700px) 100vw, 140vw"
                    width="5749"
                    height="3621"
                    alt="Kerala home among coconut palms on the backwaters of Kozhikode"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <span className="rd-project__tag">FEATURED / CONCEPT</span>
                <span className="rd-project__index">CS—01</span>
              </RedesignReveal>

              <div className="rd-stats" aria-label="Concept residence dimensions">
                {stats.map((stat, index) => (
                  <RedesignReveal className="rd-stat" delay={index * 80} key={stat.label}>
                    <span className="rd-stat__value">
                      {stat.value}
                      {stat.suffix && <small>{stat.suffix}</small>}
                    </span>
                    <span className="rd-stat__label">{stat.label}</span>
                  </RedesignReveal>
                ))}
              </div>
            </div>
            <p className="rd-stats__note">Concept metrics are indicative and shown for demonstration only.</p>

            <RedesignReveal className="rd-compare">
              <BeforeAfter
                before="/images/material-house-before-enhanced-640.webp"
                after="/images/material-house-after-enhanced-640.webp"
                beforeSrcSet="/images/material-house-before-enhanced-640.webp 640w, /images/material-house-before-enhanced-1200.webp 1200w, /images/material-house-before-enhanced-2000.webp 2000w"
                afterSrcSet="/images/material-house-after-enhanced-640.webp 640w, /images/material-house-after-enhanced-1200.webp 1200w, /images/material-house-after-enhanced-2000.webp 2000w"
                label="Material integrity: modern house under construction compared with the completed home"
              />
              <div className="rd-compare__caption">
                <span>MATERIAL INTEGRITY</span>
                <span>FIG. 04 / BEFORE–AFTER</span>
              </div>
            </RedesignReveal>

            <div className="rd-work">
              <div className="rd-work__label">
                <span>PROJECT INDEX / 04</span>
                <span>CONCEPT PLACEHOLDERS</span>
              </div>

              <div className="rd-work__grid">
                {rdWorkProjects.map((project, index) => (
                  <RedesignReveal className="rd-work-card" delay={index * 70} key={project.id}>
                    <div className="rd-work-card__media">
                      <Picture
                        name={project.image}
                        alt={project.alt}
                        sizes="(max-width: 700px) 100vw, (max-width: 900px) 50vw, 24vw"
                      />
                      <span className="rd-work-card__tag">CONCEPT / PLACEHOLDER</span>
                    </div>
                    <div className="rd-work-card__meta">
                      <span>{project.categoryLabel}</span>
                      <span>{project.code}</span>
                    </div>
                    <h4>{project.title}</h4>
                  </RedesignReveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="rd-why rd-section" id="rd-why" aria-labelledby="rd-why-title">
          <div className="rd-wrap">
            <RedesignSectionHead
              index="04"
              label="Why Choose Us"
              id="rd-why-title"
              title={
                <>
                  The foundation of everything
                  <br />
                  we build is trust.
                </>
              }
            />

            <div className="rd-why__grid">
              {rdWhyUs.map((item, index) => (
                <RedesignReveal className="rd-why__item" delay={index * 55} key={item.number}>
                  <div className="rd-why__media">
                    <Picture
                      name={item.image}
                      alt={item.alt}
                      sizes="(max-width: 700px) 100vw, (max-width: 900px) 50vw, 900px"
                      width={900}
                    />
                  </div>
                  <span className="rd-why__number">{item.number}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </RedesignReveal>
              ))}
            </div>
          </div>
        </section>

        <section className="rd-process rd-section" id="rd-process" aria-labelledby="rd-process-title">
          <div className="rd-wrap">
            <RedesignSectionHead
              index="05"
              label="Our Process"
              id="rd-process-title"
              title={
                <>
                  From vision
                  <br />
                  to reality.
                </>
              }
            />

            <ol className="rd-process__list">
              {rdProcess.map((step, index) => (
                <li key={step.number}>
                  <RedesignReveal className="rd-process__step" delay={index * 70}>
                    <div className="rd-process__media">
                      <Picture
                        name={step.image}
                        alt={step.alt}
                        sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1100px) 46vw, 32vw"
                        width={900}
                      />
                    </div>
                    <span className="rd-process__number">{step.number}</span>
                    <span className="rd-process__dot" aria-hidden="true" />
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </RedesignReveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="rd-contact rd-section" id="rd-contact" aria-labelledby="rd-contact-title">
          <div className="rd-wrap">
            <RedesignSectionHead
              index="06"
              label="Contact Us"
              id="rd-contact-title"
              title={
                <>
                  Let&apos;s build
                  <br />
                  something remarkable.
                </>
              }
              body="Have a project in mind? Looking for a reliable construction and development partner?"
            />

            <div className="rd-contact__grid rd-contact__grid--map">
              <RedesignReveal className="rd-contact__mapcard">
                {/* Our own themed map (scripts/build-contact-map.py), centred on the
                    site so the pin is always on it; fills the card the same way on
                    every screen. Phones get a closer square crop. */}
                <picture>
                  <source media="(max-width: 700px)" srcSet="/images/contact-map-square.svg" />
                  <img
                    className="rd-contact__mapimg"
                    src="/images/contact-map-wide.svg"
                    alt="Map of our location on Kanakapura Road, Karnataka"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <span className="rd-contact__maptint" aria-hidden="true" />
                <span className="rd-contact__mapcredit">© OpenStreetMap contributors</span>
                <span className="rd-contact__pin" aria-hidden="true">
                  <svg viewBox="0 0 32 42">
                    <path d="M16 41s13-14.2 13-25A13 13 0 0 0 3 16c0 10.8 13 25 13 25Z" />
                    <circle cx="16" cy="16" r="5" />
                  </svg>
                </span>
                <div className="rd-contact__mapbar">
                  <span className="rd-contact__mapplace">
                    <MapPin size={14} strokeWidth={1.4} aria-hidden="true" />
                    <span className="rd-contact__mapname">{rdContact.location}</span>
                  </span>
                  <a
                    className="rd-contact__mapbtn"
                    href={rdContact.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get directions
                    <ArrowUpRight size={14} strokeWidth={1.3} aria-hidden="true" />
                  </a>
                </div>
              </RedesignReveal>

              <div className="rd-contact__side">
                <RedesignReveal className="rd-contact__card" delay={80}>
                  <span className="rd-contact__icon" aria-hidden="true">
                    <Phone size={16} strokeWidth={1.3} />
                  </span>
                  <p className="rd-contact__label">Call us</p>
                  <div className="rd-contact__values">
                    {rdContact.phones.map((phone) => (
                      <a key={phone.href} href={phone.href}>
                        {phone.display}
                        <ArrowUpRight size={15} strokeWidth={1.2} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </RedesignReveal>

                <RedesignReveal className="rd-contact__card" delay={160}>
                  <span className="rd-contact__icon" aria-hidden="true">
                    <Mail size={16} strokeWidth={1.3} />
                  </span>
                  <p className="rd-contact__label">Email us</p>
                  <div className="rd-contact__values">
                    <a href={`mailto:${rdContact.email}`}>
                      {rdContact.email}
                      <ArrowUpRight size={15} strokeWidth={1.2} aria-hidden="true" />
                    </a>
                  </div>
                </RedesignReveal>

                <RedesignReveal className="rd-contact__cta" delay={240}>
                  <p>Let&apos;s discuss your vision and explore how we can bring it to life.</p>
                  <a className="rd-button" href={rdContact.phones[0].href}>
                    Start a Conversation
                    <Phone size={15} strokeWidth={1.2} aria-hidden="true" />
                  </a>
                </RedesignReveal>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="rd-footer">
        <div className="rd-wrap">
          <div className="rd-footer__intro">
            <p className="rd-footer__name">THANVI BUILDERS &amp; DEVELOPERS</p>
            <p className="rd-footer__tagline">
              Building with purpose. Creating with precision. Delivering with commitment.
            </p>
          </div>
          <BuildWordmark />
          <div className="rd-footer__bottom">
            <nav aria-label="Footer navigation">
              <a href="#rd-home">Home</a>
              <a href="#rd-about">About Us</a>
              <a href="#rd-services">Services</a>
              <a href="#rd-project">Projects</a>
              <a href="#rd-contact">Contact</a>
            </nav>
            <span>© 2026 Thanvi Builders &amp; Developers. All Rights Reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
