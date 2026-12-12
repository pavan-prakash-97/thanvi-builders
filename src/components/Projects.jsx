import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { Eyebrow, Picture, Reveal } from './Primitives';
import { projectCategories, projects } from '../data/site';
import ProjectModal from './ProjectModal';

export default function Projects() {
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((project) => project.category === filter)),
    [filter],
  );

  const closeProject = useCallback(() => setSelected(null), []);

  return (
    <section className="section projects" id="projects">
      <div className="section-grain" aria-hidden="true" />
      <div className="page-pad">
        <div className="section-head">
          <Reveal className="section-head__left">
            <Eyebrow>03 / Featured Projects</Eyebrow>
          </Reveal>
          <Reveal className="section-head__right" delay={0.08}>
            <p className="section-kicker">
              Concept studies that explore how structure, material, and light can shape a more
              enduring experience of place.
            </p>
          </Reveal>
        </div>

        <div className="projects__heading-row">
          <Reveal as="h2" className="display projects__title">
            OUR WORK.
            <br />
            <em>OUR LEGACY.</em>
          </Reveal>

          <Reveal className="projects__aside" delay={0.12}>
            <span className="projects__edition">SELECTED / 2026</span>
            <p>
              A portfolio framework for the work ahead. Every project below is a clearly labelled
              concept placeholder, ready to be replaced with verified THANVI work.
            </p>
          </Reveal>
        </div>

        <Reveal className="projects__toolbar">
          <div className="projects__filters" role="group" aria-label="Filter projects by category">
            <span className="projects__filter-icon" aria-hidden="true">
              <SlidersHorizontal size={14} strokeWidth={1.4} />
            </span>
            {projectCategories.map((category) => (
              <button
                key={category.key}
                type="button"
                className={`project-filter ${filter === category.key ? 'is-active' : ''}`}
                onClick={() => setFilter(category.key)}
                aria-pressed={filter === category.key}
              >
                {filter === category.key && (
                  <motion.span
                    layoutId="project-filter-bg"
                    className="project-filter__bg"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
                <span>{category.label}</span>
              </button>
            ))}
          </div>
          <span className="projects__showing">
            SHOWING {String(visible.length).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
        </Reveal>

        <motion.div className="projects__grid" layout>
          <AnimatePresence mode="popLayout">
            {visible.map((project, index) => (
              <motion.button
                layout
                key={project.id}
                type="button"
                className={`project-card project-card--${project.size}`}
                onClick={() => setSelected(project)}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.035,
                  ease: [0.22, 1, 0.36, 1],
                }}
                data-cursor="view"
                aria-label={`View ${project.title} concept study`}
              >
                <div className="project-card__media">
                  <Picture
                    name={project.image}
                    alt={`${project.title} — ${project.categoryLabel} concept study`}
                    sizes={
                      project.size === 'full'
                        ? '(max-width: 700px) 100vw, 92vw'
                        : '(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 34vw'
                    }
                  />
                  <span className="project-card__shade" aria-hidden="true" />
                  <span className="project-card__index">{project.code}</span>
                  <span className="project-card__tag">CONCEPT / PLACEHOLDER</span>
                </div>
                <div className="project-card__info">
                  <div>
                    <span className="project-card__category">{project.categoryLabel}</span>
                    <h3>{project.title}</h3>
                  </div>
                  <span className="project-card__arrow" aria-hidden="true">
                    <ArrowUpRight size={20} strokeWidth={1.2} />
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="projects__foot">
          <span className="projects__placeholder-note">
            <i aria-hidden="true" />
            All project content is placeholder-only. No completed projects, clients, or awards are
            represented.
          </span>
          <a href="#contact" className="text-link">
            Bring us your brief
            <ArrowUpRight size={16} strokeWidth={1.3} />
          </a>
        </div>
      </div>

      <ProjectModal project={selected} onClose={closeProject} />
    </section>
  );
}
