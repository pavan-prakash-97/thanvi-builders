import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Picture } from './Primitives';
import { contact, projects, services, values } from '../data/site';
import '../styles/redesign.css';

const navItems = [
  { label: 'Home', href: '#rd-home' },
  { label: 'About Us', href: '#rd-about' },
  { label: 'Services', href: '#rd-services' },
  { label: 'Projects', href: '#rd-project' },
  { label: 'Contact', href: '#rd-contact' },
];

const stats = [
  { value: '15,203', suffix: 'sqft', label: 'Floor Area' },
  { value: '9', suffix: '', label: 'Bedrooms' },
  { value: '11', suffix: '', label: 'Bathrooms' },
  { value: '15', suffix: '', label: 'Car Garage' },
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
    document.title = 'New Vision | THANVI Builders & Developers, Bengaluru';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#050505');
    if (root) root.style.background = '#050505';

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
            THANVI
          </a>

          <nav className="rd-nav__links" aria-label="New design navigation">
            {navItems.map((item) => (
              <a key={item.label} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="rd-nav__actions">
            <div className="rd-switch" role="group" aria-label="Choose design version">
              <a className="rd-switch__option" href="/" title="Switch to the original design">
                Original
              </a>
              <span className="rd-switch__option is-active" aria-current="page">
                New
              </span>
            </div>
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
          <span>THANVI / NEW VISION</span>
          <span>MENU / 01—05</span>
        </div>
        <nav aria-label="New design mobile navigation">
          {navItems.map((item, index) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              <span>0{index + 1}</span>
              {item.label}
              <ArrowUpRight size={18} strokeWidth={1.1} />
            </a>
          ))}
        </nav>
        <div className="rd-menu__foot">
          <p>Bengaluru, Karnataka, India</p>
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
            <img
              src="/images/redesign-hero-pavilion-1400.webp"
              srcSet="/images/redesign-hero-pavilion-1400.webp 1400w, /images/redesign-hero-pavilion.webp 2400w"
              sizes="100vw"
              width="2400"
              height="1230"
              alt=""
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="rd-hero__veil" aria-hidden="true" />

          <div className="rd-hero__content">
            <h1 id="rd-hero-title">
              <span>REVOLUTIONARY</span>
              <em>Designs</em>
            </h1>
          </div>
        </section>

        <section className="rd-intro rd-section" id="rd-overview" aria-labelledby="rd-intro-title">
          <div className="rd-wrap">
            <RedesignReveal className="rd-intro__grid">
              <div className="rd-intro__lead">
                <p className="rd-overline">A Masterpiece by THANVI</p>
                <h2 id="rd-intro-title">
                  The Courtyard House | Designing a Sustainable Future
                </h2>
              </div>

              <div className="rd-intro__copy">
                <p>
                  At THANVI BUILDERS &amp; DEVELOPERS, we believe that architecture plays a crucial
                  role in shaping a better future. We are committed to creating spaces that are not
                  only visually compelling, but environmentally considerate and built to endure.
                </p>
                <p>
                  Whether residential, commercial, or public, we bring together creativity,
                  technical expertise, and a single accountable team to deliver spaces that exceed
                  expectations.
                </p>
              </div>
            </RedesignReveal>
            <span className="rd-rule" aria-hidden="true" />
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
                  Intentional spaces.
                  <br />
                  Enduring value.
                </>
              }
              body="A construction and development practice bringing architecture, engineering, and building under one accountable team."
            />

            <div className="rd-about__grid">
              <RedesignReveal className="rd-about__media">
                <Picture
                  name="architecture-white"
                  alt="Geometric white contemporary architecture study"
                  sizes="(max-width: 900px) 92vw, 48vw"
                />
                <span className="rd-about__media-tag">FORM STUDY / 01</span>
              </RedesignReveal>

              <div className="rd-about__copy">
                <RedesignReveal>
                  <p className="rd-about__lead">
                    Every project begins with listening — to the site, the brief, and the people who
                    will use it. From there, we build a clear path from concept to handover.
                  </p>
                </RedesignReveal>

                <div className="rd-values">
                  {values.map((value, index) => (
                    <RedesignReveal className="rd-value" delay={index * 70} key={value.number}>
                      <span className="rd-value__number">{value.number}</span>
                      <h3>{value.title}</h3>
                      <p>{value.body}</p>
                    </RedesignReveal>
                  ))}
                </div>
              </div>
            </div>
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
              label="Services"
              id="rd-services-title"
              title={
                <>
                  One practice.
                  <br />
                  Every discipline.
                </>
              }
              body="Eight coordinated capabilities, one point of accountability — from early planning and cost control through construction and handover."
            />

            <div className="rd-services__grid">
              {services.map((service, index) => (
                <RedesignReveal className="rd-service" delay={index * 55} key={service.number}>
                  <Picture
                    name={service.image}
                    alt=""
                    className="rd-service__image"
                    sizes="(max-width: 700px) 100vw, (max-width: 900px) 50vw, 25vw"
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
          <div className="rd-wrap rd-wrap--wide">
            <h2 className="rd-sr-only" id="rd-project-title">
              The Courtyard House concept study
            </h2>

            <RedesignReveal className="rd-project__media">
              <img
                src="/images/project-residence-1600.webp"
                srcSet="/images/project-residence-480.webp 480w, /images/project-residence-900.webp 900w, /images/project-residence-1600.webp 1600w"
                sizes="(max-width: 760px) 100vw, 94vw"
                alt="Contemporary Bengaluru residence with a dark timber and glass façade that opens to a garden at dusk"
                loading="lazy"
                decoding="async"
              />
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
            <p className="rd-stats__note">Concept metrics are indicative and shown for demonstration only.</p>

            <div className="rd-work">
              <div className="rd-work__head">
                <div>
                  <p className="rd-kicker">
                    <span>03</span>
                    Project Index
                  </p>
                  <h3>Selected concept studies</h3>
                </div>
                <p className="rd-work__note">
                  A framework for the work ahead. Every study is a clearly labelled placeholder,
                  ready to be replaced with verified THANVI project material.
                </p>
              </div>

              <div className="rd-work__grid">
                {projects.slice(1, 5).map((project, index) => (
                  <RedesignReveal className="rd-work-card" delay={index * 70} key={project.id}>
                    <div className="rd-work-card__media">
                      <Picture
                        name={project.image}
                        alt={`${project.title} — ${project.categoryLabel} concept study`}
                        sizes="(max-width: 760px) 100vw, 44vw"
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

        <section className="rd-approach rd-section" id="rd-approach" aria-labelledby="rd-approach-title">
          <div className="rd-wrap">
            <RedesignReveal className="rd-approach__top">
              <span className="rd-number">1</span>
              <span>Benefits</span>
              <span className="rd-rule rd-rule--flex" aria-hidden="true" />
            </RedesignReveal>

            <div className="rd-approach__grid">
              <RedesignReveal>
                <h2 id="rd-approach-title">Transforming Spaces with Cutting-Edge Designs</h2>
              </RedesignReveal>

              <div className="rd-approach__copy">
                <RedesignReveal delay={80}>
                  <p>
                    We are dedicated to amplifying your vision by forging a collaborative
                    partnership, ensuring every detail is meticulously crafted to reflect your unique
                    perspective.
                  </p>
                  <p>
                    Embracing innovation is at the core of our ethos, propelling us to continuously
                    pioneer the adoption of cutting-edge design technologies.
                  </p>
                </RedesignReveal>
                <RedesignReveal delay={160}>
                  <p>
                    At our architectural practice, we offer personalized attention and create
                    sustainable buildings that exceed expectations.
                  </p>
                </RedesignReveal>
              </div>
            </div>
          </div>
        </section>

        <section className="rd-contact rd-section" id="rd-contact" aria-labelledby="rd-contact-title">
          <div className="rd-wrap">
            <RedesignSectionHead
              index="04"
              label="Contact"
              id="rd-contact-title"
              title={
                <>
                  Let&apos;s build
                  <br />
                  something enduring.
                </>
              }
              body="Tell us about the site, the scope, and what you want the space to make possible. We will suggest a clear next step."
            />

            <div className="rd-contact__grid">
              <div className="rd-contact__details">
                <div className="rd-contact__row">
                  <span>Email</span>
                  <p>{contact.email}</p>
                </div>
                <div className="rd-contact__row">
                  <span>Phone</span>
                  <p>{contact.phone}</p>
                </div>
                <div className="rd-contact__row">
                  <span>Studio</span>
                  <p>{contact.address}</p>
                </div>
              </div>

              <RedesignReveal className="rd-contact__panel">
                <p className="rd-contact__panel-label">NEW INQUIRIES / 2026</p>
                <p className="rd-contact__panel-title">Have a project in mind?</p>
                <a className="rd-button" href={`mailto:${contact.email}`}>
                  Start a conversation
                  <ArrowUpRight size={16} strokeWidth={1.2} aria-hidden="true" />
                </a>
                <p className="rd-contact__note">
                  Contact details are placeholders to be replaced with verified studio information
                  before launch.
                </p>
              </RedesignReveal>
            </div>
          </div>
        </section>
      </main>

      <footer className="rd-footer">
        <div className="rd-wrap">
          <div className="rd-footer__meta">
            <p>BENGALURU · KARNATAKA · INDIA</p>
            <p>ARCHITECTURE / CONSTRUCTION / DEVELOPMENT</p>
          </div>
          <div className="rd-footer__wordmark" aria-hidden="true">
            THANVI
          </div>
          <div className="rd-footer__bottom">
            <nav aria-label="Footer navigation">
              <a href="#rd-about">About Us</a>
              <a href="#rd-services">Services</a>
              <a href="#rd-project">Projects</a>
              <a href="#rd-contact">Contact</a>
              <a href="/">Original design</a>
            </nav>
            <span>© 2026 Thanvi Builders &amp; Developers</span>
            <span>NEW VISION / 01</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
