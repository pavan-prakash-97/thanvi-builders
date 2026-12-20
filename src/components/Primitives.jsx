const WIDTHS = [480, 900, 1600];

function imageUrl(name, width = 1600, ext = 'webp') {
  return `/images/${name}-${width}.${ext}`;
}

function imageSrcSet(name, ext = 'webp') {
  return WIDTHS.map((width) => `${imageUrl(name, width, ext)} ${width}w`).join(', ');
}

/**
 * Turns a WebP srcset (or single URL) into the matching AVIF one. Every WebP in
 * /public/images has an AVIF twin at the same pixel size (about half the bytes),
 * so browsers that support AVIF download the lighter file and the rest fall
 * back to WebP.
 */
export function toAvif(srcSet) {
  return srcSet.replace(/\.webp\b/g, '.avif');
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
    <picture>
      <source type="image/avif" srcSet={imageSrcSet(name, 'avif')} sizes={sizes} />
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
    </picture>
  );
}
