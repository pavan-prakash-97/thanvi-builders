import { useCallback, useRef, useState } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import { toAvif } from './Primitives';

const clamp = (value) => Math.min(100, Math.max(0, value));

export default function BeforeAfter({
  before,
  after,
  beforeSrcSet,
  afterSrcSet,
  label = 'Before and after material comparison',
}) {
  const [position, setPosition] = useState(50);
  const compareRef = useRef(null);
  const dragging = useRef(false);

  const updateFromPointer = useCallback((clientX) => {
    const node = compareRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    setPosition(clamp(((clientX - rect.left) / rect.width) * 100));
  }, []);

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromPointer(event.clientX);
  };

  const handlePointerMove = (event) => {
    if (!dragging.current) return;
    updateFromPointer(event.clientX);
  };

  const endDrag = (event) => {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event) => {
    const step = event.shiftKey ? 10 : 5;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      setPosition((value) => clamp(value - step));
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      setPosition((value) => clamp(value + step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPosition(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPosition(100);
    }
  };

  const rounded = Math.round(position);

  return (
    <div
      ref={compareRef}
      className="compare"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={rounded}
      aria-valuetext={`${rounded}% of the completed home visible`}
      aria-orientation="horizontal"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
    >
      <picture>
        <source type="image/avif" srcSet={toAvif(beforeSrcSet)} sizes="(max-width: 760px) 100vw, 45vw" />
        <img
          className="compare__image compare__before"
          src={before}
          srcSet={beforeSrcSet}
          sizes="(max-width: 760px) 100vw, 45vw"
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </picture>
      <div
        className="compare__after"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        aria-hidden="true"
      >
        <picture>
          <source type="image/avif" srcSet={toAvif(afterSrcSet)} sizes="(max-width: 760px) 100vw, 45vw" />
          <img
            className="compare__image"
            src={after}
            srcSet={afterSrcSet}
            sizes="(max-width: 760px) 100vw, 45vw"
            alt=""
            loading="lazy"
            decoding="async"
            draggable="false"
          />
        </picture>
      </div>

      <span className="compare__shade" aria-hidden="true" />
      <span className="compare__hint" aria-hidden="true">
        <ChevronsLeftRight size={11} strokeWidth={1.5} />
        DRAG TO COMPARE
      </span>
      <span className="compare__label compare__label--before" aria-hidden="true">
        BEFORE
      </span>
      <span className="compare__label compare__label--after" aria-hidden="true">
        AFTER
      </span>
      <span
        className="compare__divider"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        <span className="compare__handle">
          <ChevronsLeftRight size={17} strokeWidth={1.4} />
        </span>
      </span>
    </div>
  );
}
