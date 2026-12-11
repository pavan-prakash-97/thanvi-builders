import { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export function imageUrl(name, width = 1600) {
  return `/images/${name}-${width}.webp`;
}

export function imageSrcSet(name) {
  return [480, 900, 1600]
    .map((width) => `/images/${name}-${width}.webp ${width}w`)
    .join(', ');
}

export function Picture({
  name,
  alt,
  className = '',
  sizes = '100vw',
  width = 1600,
  priority = false,
}) {
  return (
    <img
      className={className}
      src={imageUrl(name, width)}
      srcSet={imageSrcSet(name)}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
    />
  );
}

export function Eyebrow({ children, light = false, className = '' }) {
  return (
    <span className={`eyebrow ${light ? 'eyebrow--light' : ''} ${className}`}>
      <span className="eyebrow__mark" aria-hidden="true" />
      {children}
    </span>
  );
}

export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 30,
  amount = 0.16,
  as = 'div',
  ...rest
}) {
  const reduceMotion = useReducedMotion();
  const Component = motion[as] ?? motion.div;

  return (
    <Component
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={reduceMotion ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function LineReveal({ children, delay = 0, className = '', active = true }) {
  const reduceMotion = useReducedMotion();

  return (
    <span className={`line-reveal ${className}`}>
      <motion.span
        className="line-reveal__inner"
        initial={reduceMotion ? false : { y: '115%' }}
        animate={active ? { y: '0%' } : { y: '115%' }}
        transition={{
          duration: 1.05,
          delay: reduceMotion ? 0 : delay,
          ease: [0.19, 1, 0.22, 1],
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Counter({ value, duration = 1500 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const numeric = Number(value);
  const isNumeric = Number.isFinite(numeric);
  const display = useMemo(() => String(value).padStart(2, '0'), [value]);

  return (
    <span ref={ref} className="counter" aria-label={`${value} placeholder`}>
      {isNumeric && !reduced ? (
        <motion.span
          initial={{ opacity: 0.35, y: 8 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
        >
          {display}
        </motion.span>
      ) : (
        display
      )}
    </span>
  );
}
