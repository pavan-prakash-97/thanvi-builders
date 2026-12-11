import { useRef } from 'react';
import {
  Armchair,
  ArrowUpRight,
  Blocks,
  Building2,
  ClipboardList,
  DraftingCompass,
  Hammer,
  KeyRound,
  LandPlot,
} from 'lucide-react';
import { Eyebrow, Picture, Reveal } from './Primitives';
import { services } from '../data/site';

const icons = {
  residential: Building2,
  commercial: Blocks,
  development: LandPlot,
  design: DraftingCompass,
  interior: Armchair,
  renovation: Hammer,
  management: ClipboardList,
  turnkey: KeyRound,
};

function ServiceCard({ service, index }) {
  const card = useRef(null);
  const Icon = icons[service.icon] ?? Building2;

  const onMove = (event) => {
    const node = card.current;
    if (!node || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    node.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
    node.style.setProperty('--ry', `${(x - 0.5) * 7}deg`);
    node.style.setProperty('--gx', `${x * 100}%`);
    node.style.setProperty('--gy', `${y * 100}%`);
  };

  const onLeave = () => {
    const node = card.current;
    if (!node) return;
    node.style.setProperty('--rx', '0deg');
    node.style.setProperty('--ry', '0deg');
  };

  return (
    <Reveal className="service-card" delay={(index % 4) * 0.06} amount={0.1}>
      <article
        className="service-card__inner"
        ref={card}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        data-cursor="view"
      >
        <div className="service-card__image">
          <Picture
            name={service.image}
            alt={`${service.title} — architectural reference`}
            sizes="(max-width: 700px) 92vw, (max-width: 1200px) 45vw, 23vw"
          />
          <div className="service-card__shade" aria-hidden="true" />
          <span className="service-card__icon" aria-hidden="true">
            <Icon size={19} strokeWidth={1.3} />
          </span>
          <span className="service-card__number">{service.number}</span>
          <span className="service-card__image-label">THANVI / CAPABILITY</span>
        </div>
        <div className="service-card__body">
          <div className="service-card__title-row">
            <h3>{service.title}</h3>
            <span className="service-card__arrow" aria-hidden="true">
              <ArrowUpRight size={18} strokeWidth={1.2} />
            </span>
          </div>
          <p>{service.description}</p>
          <span className="service-card__rule" aria-hidden="true" />
        </div>
        <span className="service-card__glare" aria-hidden="true" />
      </article>
    </Reveal>
  );
}

export default function Services() {
  return (
    <section className="section services" id="services">
      <div className="section-grain" aria-hidden="true" />
      <div className="services__orb" aria-hidden="true" />
      <div className="page-pad">
        <div className="section-head section-head--dark">
          <Reveal className="section-head__left">
            <Eyebrow light>02 / Our Services</Eyebrow>
          </Reveal>
          <Reveal className="section-head__right" delay={0.08}>
            <p className="section-kicker">
              One integrated practice. Eight ways we bring structure, space, and value into the
              world.
            </p>
          </Reveal>
        </div>

        <div className="services__heading-row">
          <Reveal as="h2" className="display display--light services__title">
            BUILT AROUND
            <br />
            <em>YOUR VISION.</em>
          </Reveal>
          <Reveal className="services__aside" delay={0.14}>
            <span className="services__count">
              08 <i>/</i> CAPABILITIES
            </span>
            <p>
              From the first feasibility study to the final handover, our disciplines are
              coordinated to protect the idea — and the investment.
            </p>
          </Reveal>
        </div>

        <div className="services__grid">
          {services.map((service, index) => (
            <ServiceCard key={service.title} service={service} index={index} />
          ))}
        </div>

        <Reveal className="services__footer">
          <p>Need a scope that does not fit a standard brief?</p>
          <a href="#contact" className="text-link text-link--light">
            Build a tailored engagement
            <ArrowUpRight size={16} strokeWidth={1.3} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
