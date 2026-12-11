import { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  ClipboardCheck,
  HardHat,
  KeyRound,
  MessageSquare,
  PencilRuler,
} from 'lucide-react';
import { Eyebrow, Reveal, imageUrl } from './Primitives';
import { processSteps } from '../data/site';

const icons = {
  consult: MessageSquare,
  design: PencilRuler,
  estimate: Calculator,
  build: HardHat,
  inspect: ClipboardCheck,
  handover: KeyRound,
};

const stageImages = [
  'stage-consultation',
  'service-planning',
  'stage-estimate',
  'service-construction',
  'stage-inspection',
  'stage-handover',
];

export default function Process() {
  const [active, setActive] = useState(0);
  const rail = useRef(null);
  const inView = useInView(rail, { once: false, amount: 0.35 });
  const step = processSteps[active];
  const ActiveIcon = icons[step.icon] ?? MessageSquare;
  const progress = `${((active + 1) / processSteps.length) * 100}%`;

  return (
    <section className="section process" id="process">
      <div className="section-grain" aria-hidden="true" />
      <div className="page-pad">
        <div className="section-head">
          <Reveal className="section-head__left">
            <Eyebrow>05 / Our Process</Eyebrow>
          </Reveal>
          <Reveal className="section-head__right" delay={0.08}>
            <p className="section-kicker">
              A clear, accountable path from the first conversation to the final set of keys.
            </p>
          </Reveal>
        </div>

        <div className="process__heading-row">
          <Reveal as="h2" className="display process__title">
            FROM VISION
            <br />
            TO <em>HANDOVER.</em>
          </Reveal>
          <Reveal className="process__aside" delay={0.12}>
            <span>06 / STAGES OF CERTAINTY</span>
            <p>
              Each stage has a defined outcome, a decision point, and a clear owner. Select a stage
              to see what happens.
            </p>
          </Reveal>
        </div>

        <div className="process__timeline" ref={rail}>
          <div className="process__rail" aria-hidden="true">
            <span className="process__rail-base" />
            <motion.span
              className="process__rail-fill"
              initial={{ width: 0 }}
              animate={{ width: inView ? progress : 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <div className="process__steps" role="tablist" aria-label="Construction process stages">
            {processSteps.map((item, index) => {
              const Icon = icons[item.icon] ?? MessageSquare;
              const selected = index === active;
              return (
                <Reveal className="process-step-wrap" key={item.number} delay={index * 0.05}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="process-detail"
                    id={`process-tab-${index}`}
                    className={`process-step ${selected ? 'is-active' : ''}`}
                    onClick={() => setActive(index)}
                  >
                    <span className="process-step__dot">
                      <Icon size={18} strokeWidth={1.3} />
                    </span>
                    <span className="process-step__number">{item.number}</span>
                    <span className="process-step__title">{item.title}</span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>

        <div
          className="process__detail"
          id="process-detail"
          role="tabpanel"
          aria-labelledby={`process-tab-${active}`}
        >
          <motion.div
            className="process__detail-copy"
            key={`copy-${step.number}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="process__detail-top">
              <span className="process__detail-icon">
                <ActiveIcon size={22} strokeWidth={1.25} />
              </span>
              <span className="process__detail-index">
                STAGE {step.number} <i>/</i> 06
              </span>
            </div>
            <h3>{step.title}</h3>
            <p className="process__detail-lead">{step.description}</p>
            <p className="process__detail-body">{step.detail}</p>
            <button
              type="button"
              className="process__next"
              onClick={() => setActive((value) => (value + 1) % processSteps.length)}
            >
              <span>Next stage</span>
              <ArrowRight size={16} strokeWidth={1.4} />
            </button>
          </motion.div>

          <div className="process__detail-media">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.number}
                className="process__detail-bg"
                style={{ backgroundImage: `url(${imageUrl(stageImages[active], 1600)})` }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            </AnimatePresence>
            <div className="process__detail-badge">
              <span>{step.number}</span>
              <span>{step.title.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
