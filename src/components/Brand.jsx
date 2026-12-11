export function LogoMark({ className = '' }) {
  return (
    <svg
      className={`logo-mark ${className}`}
      viewBox="0 0 42 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M2 2H40V9.4H2V2Z" fill="currentColor" />
      <path d="M16.2 9.4H25.7V36H16.2V9.4Z" fill="currentColor" />
      <path d="M25.7 15.8H40V23H25.7V15.8Z" fill="#A88C68" />
      <path d="M2 29.2H16.2V36H2V29.2Z" fill="#A88C68" />
    </svg>
  );
}

export function BrandLockup({ light = false, compact = false, className = '' }) {
  return (
    <span
      className={`brand-lockup ${light ? 'brand-lockup--light' : ''} ${
        compact ? 'brand-lockup--compact' : ''
      } ${className}`}
      role="img"
      aria-label="THANVI Builders & Developers"
    >
      <img
        className="brand-lockup__logo brand-lockup__logo--dark"
        src="/logo/thanvi-logo-dark.abfe2f06.webp"
        alt=""
        width="1200"
        height="406"
        loading="eager"
        decoding="async"
        draggable="false"
      />
      <img
        className="brand-lockup__logo brand-lockup__logo--light"
        src="/logo/thanvi-logo-light.620dc7b5.webp"
        alt=""
        width="1200"
        height="406"
        loading="eager"
        decoding="async"
        draggable="false"
      />
    </span>
  );
}
