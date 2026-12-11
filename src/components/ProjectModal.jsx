import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { Picture } from './Primitives';
import { startScroll, stopScroll, scrollToTarget } from '../lib/scroll';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    stopScroll();
    document.body.classList.add('modal-open');
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
      startScroll();
    };
  }, [project, onClose]);

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          className="project-modal"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            className="project-modal__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ y: 32, scale: 0.985 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 24, scale: 0.99 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="project-modal__close" type="button" onClick={onClose} aria-label="Close project details">
              <X size={20} strokeWidth={1.3} />
            </button>

            <div className="project-modal__media">
              <Picture
                name={project.image}
                alt={`${project.title} — conceptual architectural study`}
                sizes="(max-width: 900px) 100vw, 62vw"
                priority
              />
              <div className="project-modal__media-shade" />
              <span className="project-modal__code">{project.code}</span>
              <span className="project-modal__placeholder">CONCEPT STUDY / SAMPLE PLACEHOLDER</span>
            </div>

            <div className="project-modal__body">
              <div className="project-modal__title-row">
                <div>
                  <span className="project-modal__category">{project.categoryLabel}</span>
                  <h3 id="project-modal-title">{project.title}</h3>
                </div>
                <span className="project-modal__serif" aria-hidden="true">
                  TB
                </span>
              </div>

              <p className="project-modal__summary">{project.summary}</p>

              <div className="project-modal__details">
                <div>
                  <span>Category</span>
                  <p>{project.categoryLabel}</p>
                </div>
                <div>
                  <span>Scope</span>
                  <p>{project.scope}</p>
                </div>
                <div>
                  <span>Status</span>
                  <p>{project.year}</p>
                </div>
                <div>
                  <span>Location</span>
                  <p>To be confirmed</p>
                </div>
              </div>

              <div className="project-modal__note">
                <span className="project-modal__note-mark" aria-hidden="true" />
                <p>
                  This is a sample concept project used to demonstrate the portfolio layout. It is
                  not a completed THANVI project. Replace with verified project details, imagery,
                  location, and credentials before launch.
                </p>
              </div>

              <div className="project-modal__footer">
                <a
                  href="#contact"
                  className="text-link"
                  onClick={(event) => {
                    event.preventDefault();
                    onClose();
                    window.setTimeout(() => scrollToTarget('#contact'), 420);
                  }}
                >
                  Discuss a similar brief
                  <ArrowUpRight size={16} strokeWidth={1.3} />
                </a>
                <span>THANVI / SELECTED WORKS / 2026</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
