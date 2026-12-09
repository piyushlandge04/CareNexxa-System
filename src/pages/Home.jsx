import React, { useState, useRef } from 'react';
import { motion as Motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  TrendingUp,
  CalendarCheck,
  Receipt,
  Users,
  LayoutDashboard,
} from 'lucide-react';
import SubscriptionCards from '../components/SubscriptionCards';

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
            Smooth clinic and hospital workflows—manage structured patient data, clinic revenue analysis, and real-time clinic performance in one workspace.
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

const WHY_CARENEXXA_REASONS = [
  {
    icon: Activity,
    title: 'Zero Front-Desk Bottlenecks',
    desc: 'Unify patient check-in, appointment queues, and doctor consultations so staff never waste time chasing paper slips.',
  },
  {
    icon: Users,
    title: 'Structured, Searchable Patient Data',
    desc: 'Keep every patient’s profile, clinical history, and visit records organized and accessible in seconds across return visits.',
  },
  {
    icon: TrendingUp,
    title: 'Clear Clinic Revenue & Expense Analysis',
    desc: 'Know exact daily collections, pending balances, operating costs, and net surplus in real time—no spreadsheet guesswork.',
  },
  {
    icon: LayoutDashboard,
    title: 'Actionable Clinic Performance Insights',
    desc: 'Monitor appointment turnaround, OPD completion rates, and doctor utilization to run a faster, stronger clinic or hospital.',
  },
];

const WHY_IMPACT_STATS = [
  {
    value: '3× Faster',
    label: 'Desk-to-Doctor Flow',
  },
  {
    value: '100%',
    label: 'Organized Patient Data',
  },
  {
    value: 'Real-Time',
    label: 'Revenue & Performance',
  },
];

const AboutSection = () => {
  const aboutRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: aboutRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 22, mass: 0.4 });
  const leftParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [48, 0, -36]);
  const rightParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [72, 0, -50]);

  return (
    <section
      ref={aboutRef}
      id="about"
      className="site-section site-section-alt about-window"
      style={{ scrollMarginTop: '68px' }}
    >
      <div className="site-container">
        <div className="why-carenexxa-layout">
          {/* Left Column: Why Use CareNexxa */}
          <Motion.div
            style={{ y: leftParallaxY }}
            initial={{ opacity: 0, x: -34 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="why-reasons-col"
          >
            <span className="section-eyebrow">Why Use CareNexxa</span>
            <h2 className="section-title">
              Why Clinics &amp; Hospitals <br />
              <span className="teal-text">Switch to CareNexxa.</span>
            </h2>
            <p className="why-lead">
              Paper registers lose records, spreadsheets miss revenue leaks, and bloated hospital software slows down your staff. CareNexxa gives your team one clean platform built for smooth workflows, organized patient data, accurate revenue analysis, and measurable clinic performance.
            </p>

            <div className="why-reason-list">
              {WHY_CARENEXXA_REASONS.map((item, idx) => (
                <Motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.48, delay: 0.06 * idx, ease: EASE_OUT }}
                  className="why-reason-item"
                >
                  <span className="why-reason-icon" aria-hidden="true">
                    <item.icon size={18} />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                </Motion.div>
              ))}
            </div>
          </Motion.div>

          {/* Right Column: Open Typographic Impact & Live Growth Curve */}
          <Motion.div
            style={{ y: rightParallaxY }}
            initial={{ opacity: 0, x: 34 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.62, delay: 0.1, ease: EASE_OUT }}
            className="why-impact-showcase"
          >
            <div className="why-impact-intro">
              <span className="why-impact-kicker">CLINIC IMPACT AT A GLANCE</span>
              <h3>One system for patient care, workflow speed, and financial clarity.</h3>
            </div>

            <div className="why-impact-stats">
              {WHY_IMPACT_STATS.map((stat, idx) => (
                <Motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.45, delay: 0.14 + idx * 0.07, ease: EASE_OUT }}
                  className="why-impact-stat"
                >
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </Motion.div>
              ))}
            </div>

            {/* Open Atmospheric Growth Curve */}
            <div className="why-impact-visual" aria-hidden="true">
              <div className="why-visual-caption">
                <span>Daily OPD Flow &amp; Clinic Revenue</span>
                <strong>+38% Clarity</strong>
              </div>
              <svg viewBox="0 0 420 150" className="why-impact-svg" fill="none">
                <defs>
                  <linearGradient id="whyCurveFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1abc9c" stopOpacity="0.26" />
                    <stop offset="100%" stopColor="#1abc9c" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 124 C 65 120, 105 92, 165 88 C 225 84, 265 48, 325 36 C 365 28, 395 16, 420 12 L 420 150 L 0 150 Z"
                  fill="url(#whyCurveFill)"
                />
                <Motion.path
                  d="M0 124 C 65 120, 105 92, 165 88 C 225 84, 265 48, 325 36 C 365 28, 395 16, 420 12"
                  stroke="#0d9488"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 1.1, delay: 0.2, ease: EASE_OUT }}
                />
                <circle cx="165" cy="88" r="4.5" fill="#ffffff" stroke="#0d9488" strokeWidth="2.5" />
                <circle cx="325" cy="36" r="4.5" fill="#ffffff" stroke="#0d9488" strokeWidth="2.5" />
                <circle cx="412" cy="14" r="5" fill="#1abc9c" />
              </svg>
              <div className="why-visual-milestones">
                <span>Patient Intake</span>
                <span>OPD Sync</span>
                <span>Revenue &amp; Performance</span>
              </div>
            </div>

            <div className="why-impact-foot">
              <div>
                <strong>Launch in 15 minutes</strong>
                <span>₹999/month · Unified clinic &amp; hospital workspace</span>
              </div>
              <Link to="/register" className="why-compare-cta">
                <span>Get Started</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </Motion.div>
        </div>
      </div>
    </section>
  );
};

const SERVICE_ITEMS = [
  {
    icon: Users,
    title: 'Patient Data Management',
    desc: 'Centralize patient profiles, unique identifiers, and visit records with fast lookup and strict record integrity.',
    to: '#contact',
    cta: 'Get Started',
  },
  {
    icon: CalendarCheck,
    title: 'Clinic & Hospital Workflow',
    desc: 'Streamline front-desk check-ins, doctor slot scheduling, and OPD queues without overlaps or bottlenecks.',
    to: '#contact',
    cta: 'Request Access',
  },
  {
    icon: Receipt,
    title: 'Clinic Revenue Analysis',
    desc: 'Monitor total collections, outstanding dues, operating expenses, and net cash surplus in real time.',
    to: '#contact',
    cta: 'Book Demo',
  },
  {
    icon: LayoutDashboard,
    title: 'Clinic Performance',
    desc: 'Measure consultation completion rates, doctor utilization, and daily patient throughput from live data.',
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
          <h2 className="section-title">Everything Your Clinic Needs</h2>
          <p className="section-lead">
            Modular SaaS workflows built for clinics and hospitals—organized patient data, smooth operations, and clear revenue intelligence.
          </p>
        </Motion.div>

        <Motion.div className="services-editorial-grid" style={{ y: cardsParallaxY, opacity: cardsOpacity }}>
          {SERVICE_ITEMS.map((service, idx) => (
            <Motion.div
              key={service.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.52, delay: idx * 0.09, ease: EASE_OUT }}
              className="service-editorial-item"
            >
              <div className="service-editorial-icon">
                <service.icon size={22} strokeWidth={1.9} />
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-desc">{service.desc}</p>

              <a href={service.to} className="card-action-link">
                <span>{service.cta}</span>
                <ArrowRight size={15} />
              </a>
            </Motion.div>
          ))}
        </Motion.div>
      </div>
    </section>
  );
};

const PlansSection = () => {
  const navigate = useNavigate();
  const plansRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: plansRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 22, mass: 0.4 });
  const bgParallaxY = useTransform(smoothProgress, [0, 1], [-55, 55]);
  const cardParallaxY = useTransform(smoothProgress, [0, 0.5, 1], [48, 0, -36]);

  return (
    <section ref={plansRef} id="plans" className="plans-showcase-section" style={{ scrollMarginTop: '68px' }}>
      <Motion.div
        className="plans-showcase-bg"
        style={{ y: bgParallaxY }}
        aria-hidden="true"
      />
      <div className="site-container" style={{ position: 'relative', zIndex: 1 }}>
        <Motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.58, ease: EASE_OUT }}
          className="section-header plans-dark-header"
        >
          <span className="plans-eyebrow">TRANSPARENT PRICING</span>
          <h2 className="plans-title">
            CareNexxa Pricing Plans
          </h2>
          <p className="plans-lead">
            Start with a 3-month free trial, then continue seamlessly with our transparent ₹999 monthly plan.
          </p>
        </Motion.div>

        <Motion.div style={{ y: cardParallaxY }}>
          <SubscriptionCards onSelect={(planId) => navigate(`/register?plan=${planId}`)} />
        </Motion.div>

        <Motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.45, delay: 0.16, ease: EASE_OUT }}
          className="plans-trial-footnote"
        >
          Start your 3-month free trial. No credit card required.{' '}
          <a href="#contact">Talk to our team</a>
        </Motion.p>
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
              Get started today and run smooth clinic workflows, patient data, and revenue performance with confidence.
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
              Empowering clinics and hospitals with smooth workflows, patient data clarity, and revenue performance insights.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">SITE MAP</h4>
            <div className="footer-links">
              <a href="#home" className="footer-link">Home</a>
              <a href="#about" className="footer-link">About</a>
              <a href="#services" className="footer-link">Services</a>
              <a href="#plans" className="footer-link">Plans</a>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">RESOURCES</h4>
            <div className="footer-links">
              <a href="#plans" className="footer-link">3-Month Free Trial</a>
              <a href="#plans" className="footer-link">Essential Plan</a>
              <Link to="/register" className="footer-link">Sign Up</Link>
              <Link to="/login" className="footer-link">Login</Link>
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
