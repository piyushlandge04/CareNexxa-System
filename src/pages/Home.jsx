import React, { useState, useRef } from 'react';
import { motion as Motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Activity,
  ShieldCheck,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Cpu,
  CalendarCheck,
  Receipt,
  Users,
  Check,
  Printer,
  LayoutDashboard,
} from 'lucide-react';

const EASE_OUT = [0.16, 1, 0.3, 1];
const VIEWPORT = { once: false, amount: 0.14 };

const HeroSection = () => {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  return (
    <section ref={heroRef} id="home" className="hero-container" style={{ scrollMarginTop: '0px' }}>
      <video
        className="hero-bg-video"
        poster="/videos/hero-poster.jpg"
        preload="auto"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
      >
        <source src="/videos/hero-bg.mp4" type="video/mp4" />
      </video>
      <div className="hero-overlay" />

      <Motion.div className="hero-inner" style={{ y: contentY, opacity: contentOpacity }}>
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
          className="hero-content"
        >
          <h1 className="hero-title">
            Run Your Clinic <br />
            <span className="teal-text">Without Friction.</span>
          </h1>
          <p className="hero-subtitle">
            Reduce daily clinic workload—manage patient intake, OPD consultations, printable INR billing, revenue tracking, and clinic analysis in one workspace.
          </p>

          <div className="hero-actions">
            <a href="#contact" className="hero-btn-primary">
              <span>Book Demo</span>
              <ArrowRight size={16} strokeWidth={2.5} />
            </a>
            <a href="#services" className="hero-btn-secondary">
              Explore Platform
            </a>
          </div>
        </Motion.div>
      </Motion.div>
    </section>
  );
};

const WORKFLOW_PILLARS = [
  {
    step: '01',
    icon: Users,
    title: 'Single-Pass Intake',
    desc: 'Register each patient once with a unique identifier carried across every visit and bill.',
  },
  {
    step: '02',
    icon: CalendarCheck,
    title: 'Conflict-Free Slots',
    desc: 'Schedule visits per doctor with automatic overlap guards and instant cancellation release.',
  },
  {
    step: '03',
    icon: Receipt,
    title: 'Accurate INR Billing',
    desc: 'Itemized per-visit invoicing in ₹ with reproducible totals and clean payment status.',
  },
  {
    step: '04',
    icon: Printer,
    title: 'Clean A5 Receipts',
    desc: 'Print-ready clinic invoices omitting navigation and controls for immediate patient handoff.',
  },
];

const AboutSection = () => {
  const aboutRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: aboutRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 22, mass: 0.4 });
  const copyParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [60, 0, -50]);
  const copyOpacity = useTransform(smoothProgress, [0, 0.22, 0.82, 1], [0.25, 1, 1, 0.55]);
  const pillarParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [85, 0, -65]);
  const pillarScale = useTransform(smoothProgress, [0, 0.3, 0.75, 1], [0.92, 1, 1, 0.96]);

  return (
    <section ref={aboutRef} id="about" className="site-section site-section-alt about-window" style={{ scrollMarginTop: '68px' }}>
      <div className="site-container">
        <div className="about-grid">
          <Motion.div
            style={{ y: copyParallaxY, opacity: copyOpacity }}
            initial={{ opacity: 0, x: -36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.65, ease: EASE_OUT }}
          >
            <span className="section-eyebrow">Why CareNexxa</span>
            <h2 className="section-title">
              Built for Daily <br />
              <span className="teal-text">Clinic Operations.</span>
            </h2>
            <p className="section-lead" style={{ marginBottom: '2rem' }}>
              CareNexxa replaces scattered spreadsheets and paper registers with one clinic-first SaaS workspace—cutting daily workload while tracking revenue and clinic analysis.
            </p>

            <div className="about-feature-list">
              <Motion.div
                initial={{ opacity: 0, x: -32 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT }}
                className="about-feature-item"
              >
                <div className="icon-chip">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="about-feature-title">Clinic-Scoped Workspaces</h3>
                  <p className="about-feature-desc">
                    Each clinic operates in its own isolated workspace built to simplify daily doctor and OPD workflows.
                  </p>
                </div>
              </Motion.div>

              <Motion.div
                initial={{ opacity: 0, x: -32 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.55, delay: 0.22, ease: EASE_OUT }}
                className="about-feature-item"
              >
                <div className="icon-chip">
                  <Cpu size={20} />
                </div>
                <div>
                  <h3 className="about-feature-title">Revenue &amp; Clinic Analysis</h3>
                  <p className="about-feature-desc">
                    Track daily collections, pending balances, clinic expenses, and net cash surplus in real time.
                  </p>
                </div>
              </Motion.div>
            </div>
          </Motion.div>

          <Motion.div className="pillar-grid" style={{ y: pillarParallaxY, scale: pillarScale }}>
            {WORKFLOW_PILLARS.map((item, idx) => (
              <Motion.div
                key={item.step}
                initial={{ opacity: 0, y: 42, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ y: -6, scale: 1.02 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.58, delay: idx * 0.1, ease: EASE_OUT }}
                className="minimal-card pillar-card"
              >
                <div className="pillar-card-top">
                  <div className="icon-chip">
                    <item.icon size={18} />
                  </div>
                  <span className="pillar-step">{item.step}</span>
                </div>
                <h3 className="pillar-title">{item.title}</h3>
                <p className="pillar-desc">{item.desc}</p>
              </Motion.div>
            ))}
          </Motion.div>
        </div>
      </div>
    </section>
  );
};

const SERVICE_ITEMS = [
  {
    icon: Users,
    title: 'Patient Registry',
    desc: 'Fast intake with unique patient IDs, instant search by name or ID, and clean record separation.',
    to: '#contact',
    cta: 'Get Started',
  },
  {
    icon: CalendarCheck,
    title: 'Visit Scheduling',
    desc: 'Assign doctors with start and end times, prevent double-bookings, and free cancelled slots.',
    to: '#contact',
    cta: 'Request Access',
  },
  {
    icon: Receipt,
    title: 'INR Billing & Print',
    desc: 'Create itemized ₹ invoices per visit, record full payment once, and print clean A5 bills.',
    to: '/bill',
    cta: 'Preview Sample Bill',
  },
  {
    icon: LayoutDashboard,
    title: 'Revenue & Clinic Analysis',
    desc: 'Live financial and operational insights derived directly from your clinic patients, visits, and collected INR revenue.',
    to: '#plans',
    cta: 'View Plans',
  },
];

const Services = () => {
  const servicesRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: servicesRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 22, mass: 0.4 });
  const headerParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [36, 0, -28]);
  const cardsParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [76, 0, -56]);
  const cardsOpacity = useTransform(smoothProgress, [0, 0.22, 0.85, 1], [0.25, 1, 1, 0.55]);

  return (
    <section ref={servicesRef} id="services" className="site-section services-window" style={{ scrollMarginTop: '68px' }}>
      <div className="site-container">
        <Motion.div
          style={{ y: headerParallaxY }}
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="section-header"
        >
          <span className="section-eyebrow">Platform Modules</span>
          <h2 className="section-title">Everything Your Front Desk Needs</h2>
          <p className="section-lead">
            Modular SaaS workflows designed for Indian clinics—fast to learn, accurate under pressure, and ready to print.
          </p>
        </Motion.div>

        <Motion.div className="cards-grid-4" style={{ y: cardsParallaxY, opacity: cardsOpacity }}>
          {SERVICE_ITEMS.map((service, idx) => (
            <Motion.div
              key={service.title}
              initial={{ opacity: 0, y: 52, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ y: -6, scale: 1.02 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.58, delay: idx * 0.11, ease: EASE_OUT }}
              className="minimal-card service-card"
            >
              <div className="icon-chip" style={{ marginBottom: '1.25rem' }}>
                <service.icon size={20} />
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-desc">{service.desc}</p>

              {service.to.startsWith('#') ? (
                <a href={service.to} className="card-action-link">
                  <span>{service.cta}</span>
                  <ArrowRight size={15} />
                </a>
              ) : (
                <Link to={service.to} className="card-action-link">
                  <span>{service.cta}</span>
                  <ArrowRight size={15} />
                </Link>
              )}
            </Motion.div>
          ))}
        </Motion.div>
      </div>
    </section>
  );
};

const PLANS = [
  {
    name: 'Essential',
    icon: Users,
    price: '₹999',
    period: '/ month',
    desc: 'For single-doctor clinics starting digital OPD, INR billing, and printable A5 receipts.',
    features: [
      'Front Desk & Doctor workspace in one',
      'Patient registry & token queue',
      'OPD consultations & manual Rx',
      'INR billing & A5 / A4 print',
    ],
    cta: 'Book Demo',
    note: 'Starting at ₹999 / month · Guided setup included',
    featured: true,
  },
];

const PlansSection = () => {
  const plansRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: plansRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 22, mass: 0.4 });
  const bgParallaxY = useTransform(smoothProgress, [0, 1], [-65, 65]);
  const bgScale = useTransform(smoothProgress, [0, 0.5, 1], [0.95, 1.06, 0.98]);
  const cardParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [68, 0, -52]);
  const cardScale = useTransform(smoothProgress, [0, 0.32, 0.75, 1], [0.9, 1, 1, 0.95]);

  return (
    <section ref={plansRef} id="plans" className="plans-showcase-section" style={{ scrollMarginTop: '68px' }}>
      <Motion.div
        className="plans-showcase-bg"
        style={{ y: bgParallaxY, scale: bgScale }}
        aria-hidden="true"
      />
      <div className="site-container" style={{ position: 'relative', zIndex: 1 }}>
        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.58, ease: EASE_OUT }}
          className="section-header"
        >
          <span className="section-eyebrow">Simple, Transparent Pricing</span>
          <h2 className="section-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 2.85rem)' }}>
            One Plan for Your Clinic
          </h2>
          <p className="section-lead">
            Register your clinic account for free, then activate CareNexxa Essential at ₹999/month for daily OPD, prescriptions, and INR billing.
          </p>
        </Motion.div>

        <Motion.div className="plans-grid single" style={{ y: cardParallaxY, scale: cardScale }}>
          {PLANS.map((plan, idx) => (
            <Motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 48, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ y: -6, scale: 1.015 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.62, delay: idx * 0.08, ease: EASE_OUT }}
              className="sub-dark-card"
              style={{ maxWidth: '420px', margin: '0 auto' }}
            >
              <div className="sub-dark-glow" aria-hidden="true" />
              <div className="sub-dark-top">
                <div className="sub-dark-icon">
                  <img src="/logo.png" alt="CareNexxa" />
                </div>
                <span className="sub-dark-pill">Most popular</span>
              </div>

              <h3 className="sub-dark-title">CareNexxa {plan.name}</h3>
              <p className="sub-dark-desc">{plan.desc}</p>

              <div className="sub-dark-price">
                <strong>{plan.price}</strong>
                {plan.period && <span>{plan.period.replace(' ', '')}</span>}
              </div>

              <Link to="/register" className="sub-dark-cta" style={{ display: 'block', textAlign: 'center' }}>
                Get Started — {plan.price}/month
              </Link>

              <div className="sub-dark-meta">
                <div>
                  <Users size={15} />
                  <span><strong>1</strong> doctor seat available</span>
                </div>
                <div>
                  <ShieldCheck size={15} />
                  <span><strong>1</strong> isolated clinic workspace</span>
                </div>
              </div>

              <div className="sub-dark-divider">
                <span>INCLUDED FEATURES</span>
              </div>

              <ul className="sub-dark-features">
                {plan.features.map((feat, featIdx) => (
                  <Motion.li
                    key={feat}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VIEWPORT}
                    transition={{ duration: 0.35, delay: 0.14 + featIdx * 0.05, ease: EASE_OUT }}
                  >
                    <span className="sub-dark-check">
                      <Check size={11} strokeWidth={3} />
                    </span>
                    <span>{feat}</span>
                  </Motion.li>
                ))}
              </ul>
            </Motion.div>
          ))}
        </Motion.div>

        <Motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
          className="plans-bottom-pill-wrap"
        >
          <a href="#contact" className="plans-bottom-pill">
            Questions about hospital rollout? Talk to us
          </a>
        </Motion.div>
      </div>
    </section>
  );
};

const CONTACT_ITEMS = [
  {
    icon: Mail,
    val: 'work.piyushlandge@gmail.com',
    href: 'mailto:work.piyushlandge@gmail.com',
  },
  {
    icon: MapPin,
    val: 'EON 44, 21st Floor, EON IT Park, EON Free Zone, Kharadi, Pune, Maharashtra 411014',
    href: 'https://maps.app.goo.gl/hwGqrgYc5XPKnFdJ6',
    external: true,
  },
  {
    icon: Phone,
    val: '+91 87 67 87 8004',
    href: 'tel:+918767878004',
  },
];

const ContactSection = () => {
  const contactRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: contactRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 22, mass: 0.4 });
  const leftParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [44, 0, -32]);
  const formParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [76, 0, -52]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus({ type: 'error', text: 'Please fill in your name, email address, and message.' });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    const subject = encodeURIComponent(`CareNexxa Inquiry from ${trimmedName}`);
    const body = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\nPhone: ${form.phone.trim() || 'Not provided'}\n\nMessage:\n${trimmedMessage}`
    );
    window.location.href = `mailto:work.piyushlandge@gmail.com?subject=${subject}&body=${body}`;
    setStatus({
      type: 'success',
      text: 'Opening your email app addressed to work.piyushlandge@gmail.com.',
    });
  };

  return (
    <section ref={contactRef} id="contact" className="site-section contact-window" style={{ scrollMarginTop: '68px' }}>
      <div className="site-container">
        <div className="support-contact-grid">
          {/* Left Column: Heading + Bottom-Aligned Contact Info */}
          <Motion.div
            style={{ y: leftParallaxY }}
            initial={{ opacity: 0, x: -42 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.62, ease: EASE_OUT }}
            className="support-contact-left"
          >
            <div>
              <h2 className="support-contact-title">
                Talk to our <br />
                support team
              </h2>
              <p className="support-contact-lead">
                Questions about deploying CareNexxa at your hospital, workspace pricing, or starting a pilot? Reach our team directly.
              </p>
            </div>

            <div className="support-contact-list">
              {CONTACT_ITEMS.map((item, idx) => (
                <Motion.a
                  key={item.val}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.48, delay: 0.12 + idx * 0.08, ease: EASE_OUT }}
                  className="support-contact-row"
                >
                  <span className="support-contact-icon">
                    <item.icon size={16} strokeWidth={2} />
                  </span>
                  <span>{item.val}</span>
                </Motion.a>
              ))}
            </div>
          </Motion.div>

          {/* Right Column: Soft Gray Card with White Inputs */}
          <Motion.div
            style={{ y: formParallaxY }}
            initial={{ opacity: 0, x: 42, scale: 0.94 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.62, delay: 0.1, ease: EASE_OUT }}
            className="support-form-card"
          >
            <form onSubmit={handleSubmit} className="support-form" noValidate>
              <div className="support-field">
                <label htmlFor="contact-name">Full Name</label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Enter Your Full Name"
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    if (status.text) setStatus({ type: '', text: '' });
                  }}
                />
              </div>

              <div className="support-field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="Enter Your Email Address"
                  value={form.email}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, email: e.target.value }));
                    if (status.text) setStatus({ type: '', text: '' });
                  }}
                />
              </div>

              <div className="support-field">
                <label htmlFor="contact-phone">Phone Number</label>
                <input
                  id="contact-phone"
                  type="tel"
                  placeholder="Enter Your Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                />
              </div>

              <div className="support-field">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  rows={4}
                  placeholder="Write Your Message Here"
                  value={form.message}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, message: e.target.value }));
                    if (status.text) setStatus({ type: '', text: '' });
                  }}
                />
              </div>

              {status.text && (
                <p className={status.type === 'error' ? 'support-error' : 'support-success'}>
                  {status.text}
                </p>
              )}

              <div className="support-form-actions">
                <button type="submit" className="support-submit-btn">
                  <span>Send Message</span>
                  <ArrowRight size={15} strokeWidth={2.25} />
                </button>
              </div>
            </form>
          </Motion.div>
        </div>
      </div>
    </section>
  );
};

const FooterSection = () => {
  const [subEmail, setSubEmail] = useState('');
  const [subNotice, setSubNotice] = useState({ type: '', text: '' });

  const handleSubscribe = (e) => {
    e.preventDefault();
    const cleaned = subEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setSubNotice({ type: 'error', text: 'Enter a valid clinic email address.' });
      return;
    }
    setSubEmail('');
    setSubNotice({
      type: 'success',
      text: `Updates queued for ${cleaned}. Reach us anytime at work.piyushlandge@gmail.com.`,
    });
  };

  return (
    <footer className="site-footer">
      <div className="site-container">
        <Motion.div
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="footer-cta-banner"
        >
          <div className="footer-cta-glow" aria-hidden="true" />
          <div className="footer-cta-content">
            <h2>
              Ready to take your clinic <br />
              to the next level?
            </h2>
            <p>
              Get started today and run your front desk, OPD, and INR billing with confidence.
            </p>
            <div className="footer-cta-actions">
              <Link to="/register" className="footer-pill-btn">
                Get Started
              </Link>
            </div>
          </div>
        </Motion.div>

        <div className="footer-grid">
          <div className="footer-brand-col">
            <div className="footer-brand-lockup">
              <img src="/logo.png" alt="CareNexxa logo" className="footer-brand-logo" />
              <span>CareNexxa</span>
            </div>
            <p className="footer-tagline">
              Empowering clinics with calm front-desk workflows and reliable INR billing solutions.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">SITE MAP</h4>
            <div className="footer-links">
              <a href="#home" className="footer-link">Home</a>
              <a href="#about" className="footer-link">About</a>
              <a href="#services" className="footer-link">Services</a>
              <a href="#plans" className="footer-link">Plans</a>
              <Link to="/login" className="footer-link">Clinic Portal</Link>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">RESOURCES</h4>
            <div className="footer-links">
              <Link to="/bill" className="footer-link">Sample A5 Invoice</Link>
              <a href="#contact" className="footer-link">Contact Us</a>
              <Link to="/register" className="footer-link">Register Clinic</Link>
              <Link to="/login" className="footer-link">Customer Login</Link>
            </div>
          </div>

          <div className="footer-join-col">
            <h4 className="footer-heading">JOIN US</h4>
            <div className="footer-social-row">
              <a
                href="mailto:work.piyushlandge@gmail.com"
                className="footer-social-btn"
                aria-label="Email CareNexxa"
              >
                <Mail size={15} />
              </a>
              <a
                href="tel:+918767878004"
                className="footer-social-btn"
                aria-label="Call CareNexxa"
              >
                <Phone size={15} />
              </a>
              <a
                href="https://maps.app.goo.gl/hwGqrgYc5XPKnFdJ6"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="CareNexxa Office Map"
              >
                <MapPin size={15} />
              </a>
              <a
                href="#contact"
                className="footer-social-btn"
                aria-label="Book CareNexxa Demo"
              >
                <Activity size={15} />
              </a>
            </div>

            <form onSubmit={handleSubscribe} className="footer-subscribe-form" noValidate>
              <input
                type="email"
                placeholder="Enter your email"
                value={subEmail}
                onChange={(e) => {
                  setSubEmail(e.target.value);
                  if (subNotice.text) setSubNotice({ type: '', text: '' });
                }}
                aria-label="Email address for CareNexxa updates"
              />
              <button type="submit" className="footer-subscribe-btn">
                Subscribe
              </button>
            </form>
            {subNotice.text && (
              <p className={`footer-sub-note ${subNotice.type}`}>
                {subNotice.text}
              </p>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} CareNexxa. All rights reserved.</p>
          <span className="footer-note">CareNexxa by Vistara Tech Studios | Piyush Landge</span>
        </div>
      </div>
    </footer>
  );
};

const Home = () => (
  <Motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <HeroSection />
    <AboutSection />
    <Services />
    <PlansSection />
    <ContactSection />
    <FooterSection />
  </Motion.main>
);

export default Home;
