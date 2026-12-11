import {
  ArrowUp,
  ArrowUpRight,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { BrandLockup } from './Brand';
import { contact, navLinks, services, brand } from '../data/site';
import { scrollToTarget } from '../lib/scroll';

const socialIcons = {
  instagram: Instagram,
  linkedin: Linkedin,
  facebook: Facebook,
};

export default function Footer() {
  const go = (event, href) => {
    event.preventDefault();
    scrollToTarget(href);
  };

  return (
    <footer className="footer">
      <div className="footer__bg" aria-hidden="true">
        <div className="section-grain" />
      </div>
      <div className="page-pad">
        <div className="footer__top">
          <div className="footer__brand">
            <BrandLockup light />
            <p>{brand.shortDescription}</p>
            <div className="footer__socials" aria-label="Social media">
              {contact.socials.map((social) => {
                const Icon = socialIcons[social.key] ?? Instagram;
                return social.href ? (
                  <a
                    key={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                  >
                    <Icon size={16} strokeWidth={1.4} />
                  </a>
                ) : (
                  <span
                    key={social.key}
                    className="footer__social-placeholder"
                    title={`${social.label} link pending`}
                    aria-label={`${social.label} link pending`}
                  >
                    <Icon size={16} strokeWidth={1.4} />
                  </span>
                );
              })}
            </div>
          </div>

          <div className="footer__col">
            <span className="footer__label">Navigate</span>
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={(event) => go(event, link.href)}>
                {link.label}
              </a>
            ))}
          </div>

          <div className="footer__col footer__col--services">
            <span className="footer__label">Capabilities</span>
            {services.slice(0, 6).map((service) => (
              <a
                key={service.title}
                href="#services"
                onClick={(event) => go(event, '#services')}
              >
                {service.title}
              </a>
            ))}
            <a href="#services" onClick={(event) => go(event, '#services')} className="footer__more">
              All services <ArrowUpRight size={13} strokeWidth={1.3} />
            </a>
          </div>

          <div className="footer__col footer__contact">
            <span className="footer__label">Studio</span>
            <p className="footer__contact-line">
              <MapPin size={15} strokeWidth={1.3} />
              <span>{contact.address}</span>
            </p>
            <p className="footer__contact-line">
              <Phone size={15} strokeWidth={1.3} />
              <span>{contact.phone}</span>
            </p>
            <p className="footer__contact-line">
              <Mail size={15} strokeWidth={1.3} />
              <span>{contact.email}</span>
            </p>
            <a href="#contact" className="footer__cta" onClick={(event) => go(event, '#contact')}>
              Start a project
              <ArrowUpRight size={15} strokeWidth={1.3} />
            </a>
          </div>
        </div>

        <div className="footer__strip">
          <span>CONCRETE / FORM / LIGHT</span>
          <span className="footer__strip-line" aria-hidden="true" />
          <span>BUILT WITH INTENT. MADE TO LAST.</span>
        </div>

        <div className="footer__wordmark" aria-hidden="true">
          <span>THANVI</span>
        </div>

        <div className="footer__bottom">
          <span>{brand.copyright}</span>
          <span className="footer__bottom-center">ALL RIGHTS RESERVED / 2026</span>
          <button type="button" className="footer__top-btn" onClick={() => scrollToTarget('#home')}>
            Back to top
            <span>
              <ArrowUp size={14} strokeWidth={1.4} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
