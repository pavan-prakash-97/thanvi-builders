import { useEffect, useRef } from 'react';

export function ScrollProgress() {
  const line = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      if (line.current) line.current.style.transform = `scaleX(${progress})`;
      frame = 0;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <span ref={line} />
    </div>
  );
}

export function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    if (!fine.matches) return undefined;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let frame = 0;
    let visible = false;

    const move = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        document.body.classList.add('has-cursor');
      }
      const interactive = event.target.closest('a, button, [data-cursor], input, textarea, select');
      const project = event.target.closest('[data-cursor="view"]');
      if (ring.current) ring.current.classList.toggle('is-active', Boolean(interactive));
      if (dot.current) dot.current.classList.toggle('is-active', Boolean(interactive));
      if (label.current) {
        label.current.textContent = project ? 'VIEW' : '';
        label.current.classList.toggle('is-visible', Boolean(project));
      }
    };

    const raf = () => {
      ringX += (targetX - ringX) * 0.15;
      ringY += (targetY - ringY) * 0.15;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      if (ring.current) {
        ring.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      if (label.current) {
        label.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      frame = requestAnimationFrame(raf);
    };

    const leave = () => {
      visible = false;
      document.body.classList.remove('has-cursor');
      if (dot.current) dot.current.style.opacity = '0';
      if (ring.current) ring.current.style.opacity = '0';
      if (label.current) label.current.style.opacity = '0';
    };
    const enter = () => {
      if (dot.current) dot.current.style.opacity = '1';
      if (ring.current) ring.current.style.opacity = '1';
      if (label.current) label.current.style.opacity = '1';
    };

    window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('mouseleave', leave);
    document.addEventListener('mouseenter', enter);
    frame = requestAnimationFrame(raf);

    return () => {
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseleave', leave);
      document.removeEventListener('mouseenter', enter);
      cancelAnimationFrame(frame);
      document.body.classList.remove('has-cursor');
    };
  }, []);

  return (
    <>
      <span className="cursor-dot" ref={dot} aria-hidden="true" />
      <span className="cursor-ring" ref={ring} aria-hidden="true" />
      <span className="cursor-label" ref={label} aria-hidden="true" />
    </>
  );
}
