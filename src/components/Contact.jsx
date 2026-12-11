import { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Facebook,
  Instagram,
  Linkedin,
  LoaderCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { Eyebrow, Reveal } from './Primitives';
import { contact, services } from '../data/site';

const socialIcons = {
  instagram: Instagram,
  linkedin: Linkedin,
  facebook: Facebook,
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phonePattern = /^[+\d][\d\s().-]{6,}$/;

const initialForm = {
  name: '',
  email: '',
  phone: '',
  service: '',
  details: '',
  consent: false,
  company: '',
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [success, setSuccess] = useState(null);
  const [notice, setNotice] = useState('');
  const formRef = useRef(null);
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;

  const reference = useMemo(() => {
    const stamp = new Date().toISOString().slice(2, 10).replaceAll('-', '');
    const random = Math.floor(100 + Math.random() * 900);
    return `TB-${stamp}-${random}`;
  }, [success]);

  const update = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    if (status === 'error') setStatus('idle');
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!emailPattern.test(form.email.trim())) next.email = 'Please enter a valid email address.';
    if (!phonePattern.test(form.phone.trim()))
      next.phone = 'Please enter a valid phone number with country code.';
    if (!form.service) next.service = 'Please select the service you need.';
    if (form.details.trim().length < 12)
      next.details = 'Please share a little more about your project.';
    if (!form.consent) next.consent = 'Please confirm we may contact you about this inquiry.';
    setErrors(next);
    return next;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (status === 'submitting') return;
    if (form.company.trim()) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setStatus('idle');
      const firstKey = Object.keys(nextErrors)[0];
      formRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setStatus('submitting');
    const payload = {
      reference,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      service: form.service,
      details: form.details.trim(),
      source: 'THANVI website',
      submittedAt: new Date().toISOString(),
    };

    try {
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
      } else {
        const stored = JSON.parse(localStorage.getItem('thanvi-inquiries') ?? '[]');
        stored.push(payload);
        localStorage.setItem('thanvi-inquiries', JSON.stringify(stored.slice(-20)));
        await new Promise((resolve) => setTimeout(resolve, 850));
      }

      setSuccess({ ...payload, delivered: Boolean(endpoint) });
      setStatus('success');
      setForm(initialForm);
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 4200);
  };

  const handlePlaceholder = (label) => {
    showNotice(`${label} is a placeholder. Add your verified business details in src/data/site.js.`);
  };

  return (
    <section className="section contact" id="contact">
      <div className="section-grain" aria-hidden="true" />
      <div className="page-pad">
        <div className="section-head">
          <Reveal className="section-head__left">
            <Eyebrow>07 / Contact</Eyebrow>
          </Reveal>
          <Reveal className="section-head__right" delay={0.08}>
            <p className="section-kicker">
              Tell us what you are imagining. We will respond with a considered next step.
            </p>
          </Reveal>
        </div>

        <div className="contact__heading-row">
          <Reveal as="h2" className="display contact__title">
            LET'S DISCUSS
            <br />
            YOUR NEXT <em>PROJECT.</em>
          </Reveal>
          <Reveal className="contact__aside" delay={0.12}>
            <span>NEW INQUIRIES / 2026</span>
            <p>
              Share the essentials below. The more context you provide, the more useful our first
              conversation can be.
            </p>
          </Reveal>
        </div>

        <div className="contact__grid">
          <Reveal className="contact__form-wrap" amount={0.08}>
            {status === 'success' && success ? (
              <div className="contact-success" role="status">
                <span className="contact-success__icon">
                  <Check size={26} strokeWidth={1.5} />
                </span>
                <span className="contact-success__eyebrow">INQUIRY / {success.reference}</span>
                <h3>Thank you, {success.name.split(' ')[0]}.</h3>
                <p>
                  {success.delivered
                    ? 'Your inquiry has been sent. A member of the THANVI team will be in touch using the details provided.'
                    : 'Your inquiry has been prepared and saved in this preview. Connect a contact endpoint to deliver submissions to your team.'}
                </p>
                <div className="contact-success__details">
                  <span>{success.service}</span>
                  <span>{success.email}</span>
                </div>
                {!success.delivered && (
                  <p className="contact-success__note">
                    Preview mode: no message has left this device. Configure{' '}
                    <code>VITE_CONTACT_ENDPOINT</code> for live delivery.
                  </p>
                )}
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setStatus('idle');
                    setSuccess(null);
                  }}
                >
                  Submit another inquiry
                  <ArrowUpRight size={16} strokeWidth={1.3} />
                </button>
              </div>
            ) : (
              <form className="contact-form" ref={formRef} onSubmit={submit} noValidate>
                <div className="contact-form__topline">
                  <span>PROJECT INQUIRY</span>
                  <span>FIELDS MARKED * ARE REQUIRED</span>
                </div>

                <div className="field-row">
                  <div className={`field ${errors.name ? 'has-error' : ''}`}>
                    <label htmlFor="contact-name">Full Name *</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your full name"
                      required
                      value={form.name}
                      onChange={update}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                    />
                    <span className="field__line" aria-hidden="true" />
                    {errors.name && (
                      <span className="field__error" id="name-error">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className={`field ${errors.email ? 'has-error' : ''}`}>
                    <label htmlFor="contact-email">Email Address *</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      required
                      value={form.email}
                      onChange={update}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                    />
                    <span className="field__line" aria-hidden="true" />
                    {errors.email && (
                      <span className="field__error" id="email-error">
                        {errors.email}
                      </span>
                    )}
                  </div>
                </div>

                <div className="field-row">
                  <div className={`field ${errors.phone ? 'has-error' : ''}`}>
                    <label htmlFor="contact-phone">Phone Number *</label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+00 000 000 0000"
                      required
                      value={form.phone}
                      onChange={update}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                    />
                    <span className="field__line" aria-hidden="true" />
                    {errors.phone && (
                      <span className="field__error" id="phone-error">
                        {errors.phone}
                      </span>
                    )}
                  </div>

                  <div className={`field field--select ${errors.service ? 'has-error' : ''}`}>
                    <label htmlFor="contact-service">Service Required *</label>
                    <select
                      id="contact-service"
                      name="service"
                      value={form.service}
                      required
                      onChange={update}
                      aria-invalid={Boolean(errors.service)}
                      aria-describedby={errors.service ? 'service-error' : undefined}
                    >
                      <option value="">Select a service</option>
                      {services.map((service) => (
                        <option key={service.title} value={service.title}>
                          {service.title}
                        </option>
                      ))}
                    </select>
                    <span className="field__line" aria-hidden="true" />
                    {errors.service && (
                      <span className="field__error" id="service-error">
                        {errors.service}
                      </span>
                    )}
                  </div>
                </div>

                <div className={`field field--textarea ${errors.details ? 'has-error' : ''}`}>
                  <label htmlFor="contact-details">Project Details *</label>
                  <textarea
                    id="contact-details"
                    name="details"
                    rows={4}
                    placeholder="Site location, approximate scope, timeline, and what you want to achieve…"
                    required
                    value={form.details}
                    onChange={update}
                    aria-invalid={Boolean(errors.details)}
                    aria-describedby={errors.details ? 'details-error' : undefined}
                  />
                  <span className="field__line" aria-hidden="true" />
                  {errors.details && (
                    <span className="field__error" id="details-error">
                      {errors.details}
                    </span>
                  )}
                </div>

                <div className="field field--honeypot" aria-hidden="true">
                  <label htmlFor="contact-company">Company</label>
                  <input
                    id="contact-company"
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.company}
                    onChange={update}
                  />
                </div>

                <label className={`contact-consent ${errors.consent ? 'has-error' : ''}`}>
                  <input
                    type="checkbox"
                    name="consent"
                    checked={form.consent}
                    required
                    onChange={update}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? 'consent-error' : undefined}
                  />
                  <span className="contact-consent__box" aria-hidden="true">
                    <Check size={12} strokeWidth={2} />
                  </span>
                  <span>
                    I agree to be contacted by THANVI BUILDERS &amp; DEVELOPERS about this inquiry.
                  </span>
                  {errors.consent && (
                    <span className="field__error" id="consent-error">
                      {errors.consent}
                    </span>
                  )}
                </label>

                {status === 'error' && (
                  <div className="contact-form__error" role="alert">
                    Something went wrong while sending your inquiry. Please try again, or use the
                    direct contact details alongside.
                  </div>
                )}

                <div className="contact-form__actions">
                  <button className="btn btn--dark" type="submit" disabled={status === 'submitting'}>
                    <span>{status === 'submitting' ? 'Preparing inquiry' : 'Send Inquiry'}</span>
                    <span className="btn__icon">
                      {status === 'submitting' ? (
                        <LoaderCircle className="spin" size={17} strokeWidth={1.5} />
                      ) : (
                        <Send size={16} strokeWidth={1.4} />
                      )}
                    </span>
                  </button>
                  <span className="contact-form__meta">
                    {endpoint
                      ? 'Secure submission · We reply using the details provided.'
                      : 'Preview build · configure VITE_CONTACT_ENDPOINT for live delivery.'}
                  </span>
                </div>
              </form>
            )}
          </Reveal>

          <div className="contact__side">
            <Reveal className="contact-card" delay={0.08}>
              <div className="contact-card__head">
                <span>DIRECT CONTACT</span>
                <span>08</span>
              </div>
              <button
                type="button"
                className="contact-line"
                onClick={() => handlePlaceholder('Phone number')}
              >
                <span className="contact-line__icon">
                  <Phone size={17} strokeWidth={1.35} />
                </span>
                <span>
                  <small>Phone</small>
                  <strong>{contact.phone}</strong>
                </span>
                <ArrowUpRight size={16} strokeWidth={1.2} />
              </button>
              <button
                type="button"
                className="contact-line"
                onClick={() => handlePlaceholder('Email address')}
              >
                <span className="contact-line__icon">
                  <Mail size={17} strokeWidth={1.35} />
                </span>
                <span>
                  <small>Email</small>
                  <strong>{contact.email}</strong>
                </span>
                <ArrowUpRight size={16} strokeWidth={1.2} />
              </button>
              <div className="contact-line contact-line--static">
                <span className="contact-line__icon">
                  <MapPin size={17} strokeWidth={1.35} />
                </span>
                <span>
                  <small>Office</small>
                  <strong>{contact.address}</strong>
                </span>
              </div>
              <p className="contact-card__note">
                Contact details are placeholders. Add your verified business information before
                launch.
              </p>
              <div className="contact-card__actions">
                {contact.whatsapp ? (
                  <a
                    className="contact-whatsapp"
                    href={contact.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={17} strokeWidth={1.4} />
                    Chat on WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    className="contact-whatsapp"
                    onClick={() => handlePlaceholder('WhatsApp link')}
                  >
                    <MessageCircle size={17} strokeWidth={1.4} />
                    Chat on WhatsApp
                  </button>
                )}
                <div className="contact-socials" aria-label="Social media">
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
                      <button
                        type="button"
                        key={social.key}
                        onClick={() => handlePlaceholder(`${social.label} link`)}
                        aria-label={`${social.label} — link pending`}
                      >
                        <Icon size={16} strokeWidth={1.4} />
                      </button>
                    );
                  })}
                </div>
              </div>
              {notice && (
                <div className="contact-card__notice" role="status">
                  {notice}
                </div>
              )}
            </Reveal>

            <Reveal className="map-placeholder" delay={0.14}>
              <div className="map-placeholder__canvas" aria-hidden="true">
                <span className="map-placeholder__grid" />
                <span className="map-placeholder__ring map-placeholder__ring--one" />
                <span className="map-placeholder__ring map-placeholder__ring--two" />
                <span className="map-placeholder__pin">
                  <MapPin size={22} strokeWidth={1.3} />
                </span>
                <span className="map-placeholder__coords">00° 00' 00" N / 00° 00' 00" E</span>
                <span className="map-placeholder__cross map-placeholder__cross--x" />
                <span className="map-placeholder__cross map-placeholder__cross--y" />
              </div>
              <div className="map-placeholder__bar">
                <div>
                  <span>GOOGLE MAPS / PLACEHOLDER</span>
                  <p>Embed your office location here</p>
                </div>
                <button
                  type="button"
                  onClick={() => handlePlaceholder('Google Maps embed')}
                  aria-label="Google Maps embed pending"
                >
                  <ArrowUpRight size={16} strokeWidth={1.3} />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
