import {
  CalendarCheck,
  Gem,
  HeartHandshake,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Counter, Eyebrow, Picture, Reveal } from './Primitives';
import BeforeAfter from './BeforeAfter';
import { metrics, whyUs } from '../data/site';

const icons = {
  quality: ShieldCheck,
  materials: Gem,
  people: Users,
  communication: MessageCircle,
  time: CalendarCheck,
  customer: HeartHandshake,
};

export default function WhyChooseUs() {
  return (
    <section className="section why" id="why-us">
      <div className="why__bg" aria-hidden="true">
        <Picture
          name="detail-concrete"
          alt=""
          sizes="100vw"
        />
        <div className="why__bg-shade" />
        <div className="section-grain" />
      </div>

      <div className="page-pad why__content">
        <div className="section-head section-head--dark">
          <Reveal className="section-head__left">
            <Eyebrow light>04 / Why Choose Us</Eyebrow>
          </Reveal>
          <Reveal className="section-head__right" delay={0.08}>
            <p className="section-kicker">
              Strength is not only in the structure. It is in the decisions, the people, and the
              discipline behind every stage.
            </p>
          </Reveal>
        </div>

        <div className="why__grid">
          <div className="why__intro">
            <Reveal as="h2" className="display display--light why__title">
              STRENGTH
              <br />
              IN EVERY
              <br />
              <em>STRUCTURE.</em>
            </Reveal>

            <Reveal className="why__intro-copy" delay={0.12}>
              <p>
                A building is the sum of thousands of choices. We make them deliberately — with clear
                communication, tested materials, and a team that takes ownership of the outcome.
              </p>
            </Reveal>

            <Reveal className="why__image why__image--compare" delay={0.16}>
              <BeforeAfter
                before="/images/material-house-before-enhanced-640.webp"
                after="/images/material-house-after-enhanced-640.webp"
                beforeSrcSet="/images/material-house-before-enhanced-640.webp 640w, /images/material-house-before-enhanced-1200.webp 1200w, /images/material-house-before-enhanced-2000.webp 2000w"
                afterSrcSet="/images/material-house-after-enhanced-640.webp 640w, /images/material-house-after-enhanced-1200.webp 1200w, /images/material-house-after-enhanced-2000.webp 2000w"
                label="Material integrity: modern house under construction compared with the completed home"
              />
              <div className="why__image-caption why__image-caption--compare">
                <span>MATERIAL INTEGRITY</span>
                <span>FIG. 04 / BEFORE–AFTER</span>
              </div>
            </Reveal>
          </div>

          <div className="why__right">
            <div className="why__list">
              {whyUs.map((item, index) => {
                const Icon = icons[item.icon] ?? ShieldCheck;
                return (
                  <Reveal className="why-item" key={item.number} delay={index * 0.045}>
                    <span className="why-item__number">{item.number}</span>
                    <span className="why-item__icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.25} />
                    </span>
                    <div className="why-item__body">
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </div>
                    <span className="why-item__line" aria-hidden="true" />
                  </Reveal>
                );
              })}
            </div>

            <Reveal className="why__quote" delay={0.2}>
              <span className="why__quote-mark">“</span>
              <p>
                The strongest structures begin with the clearest <em>intent.</em>
              </p>
            </Reveal>
          </div>
        </div>

        <div className="metrics">
          <Reveal className="metrics__head">
            <span className="metrics__label">BY THE NUMBERS / PLACEHOLDER DATA</span>
            <span className="metrics__status">
              <i aria-hidden="true" />
              AWAITING VERIFIED FIGURES
            </span>
          </Reveal>
          <div className="metrics__grid">
            {metrics.map((metric, index) => (
              <Reveal className="metric" key={metric.label} delay={index * 0.06}>
                <span className="metric__value">
                  <Counter value={metric.value} />
                  {metric.suffix && <sup>{metric.suffix}</sup>}
                </span>
                <span className="metric__label">{metric.label}</span>
                <span className="metric__note">Editable placeholder</span>
                <span className="metric__rule" aria-hidden="true" />
              </Reveal>
            ))}
          </div>
          <p className="metrics__disclaimer">
            All numerical metrics are intentionally shown as 00. Replace with verified company
            figures in the site content file before launch.
          </p>
        </div>
      </div>
    </section>
  );
}
