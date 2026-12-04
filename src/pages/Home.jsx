import React, { useState, useRef } from 'react';
import { motion as Motion, useScroll, useTransform } from 'framer-motion';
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
  Lock,
} from 'lucide-react';

const EASE_OUT = [0.16, 1, 0.3, 1];
const VIEWPORT = { once: true, amount: 0.16 };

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
            Cloud-ready front-desk software for patient intake, doctor scheduling, and printable INR billing—built for modern hospitals.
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
    title: 'Clean A4 Receipts',
    desc: 'Print-ready hospital invoices omitting navigation and controls for immediate patient handoff.',
  },
];

const AboutSection = () => (
  <section id="about" className="site-section site-section-alt" style={{ scrollMarginTop: '80px' }}>
    <div className="site-container">
      <div className="about-grid">
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="section-eyebrow">Why CareNexxa</span>
          <h2 className="section-title">
            Built for Daily <br />
            <span className="teal-text">Clinic Operations.</span>
          </h2>
          <p className="section-lead" style={{ marginBottom: '2rem' }}>
            CareNexxa replaces scattered spreadsheets and paper registers with one hospital-scoped SaaS workspace—connecting intake, scheduling, and INR billing end to end.
          </p>

          <div className="about-feature-list">
            <div className="about-feature-item">
              <div className="icon-chip">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h3 className="about-feature-title">Hospital-Scoped Workspaces</h3>
                <p className="about-feature-desc">
                  Each hospital operates in its own isolated workspace with clear staff, doctor, and admin roles.
                </p>
              </div>
            </div>

            <div className="about-feature-item">
              <div className="icon-chip">
                <Cpu size={20} />
              </div>
              <div>
                <h3 className="about-feature-title">Guided Clinic Onboarding</h3>
                <p className="about-feature-desc">
                  Configure your hospital workspace, doctor roster, and INR billing templates in minutes.
                </p>
              </div>
            </div>
          </div>
        </Motion.div>

        <div className="pillar-grid">
          {WORKFLOW_PILLARS.map((item, idx) => (
            <Motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.48, delay: idx * 0.07, ease: EASE_OUT }}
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
        </div>
      </div>
    </div>
  </section>
);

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
    desc: 'Create itemized ₹ invoices per visit, record full payment once, and print clean A4 bills.',
    to: '/bill',
    cta: 'Preview Sample Bill',
  },
  {
    icon: LayoutDashboard,
    title: 'Operations Overview',
    desc: 'Live metrics derived directly from your active patients, appointments, and collected revenue.',
    to: '#plans',
    cta: 'View Plans',
  },
];

const Services = () => (
  <section id="services" className="site-section" style={{ scrollMarginTop: '80px' }}>
    <div className="site-container">
      <Motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="section-header"
      >
        <span className="section-eyebrow">Platform Modules</span>
        <h2 className="section-title">Everything Your Front Desk Needs</h2>
        <p className="section-lead">
          Modular SaaS workflows designed for Indian clinics—fast to learn, accurate under pressure, and ready to print.
        </p>
      </Motion.div>

      <div className="cards-grid-4">
        {SERVICE_ITEMS.map((service, idx) => (
          <Motion.div
            key={service.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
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
      </div>
    </div>
  </section>
);

const PLANS = [
  {
    name: 'Starter',
    price: '₹•••',
    period: '/mo',
    desc: 'For single-doctor clinics starting digital front-desk operations.',
    features: ['Doctor workspace access', 'Front-desk staff seat', 'Patient registry & search', 'INR billing & A4 print'],
    featured: false,
  },
  {
    name: 'Growth',
    price: '₹•••',
    period: '/mo',
    desc: 'For growing multi-doctor clinics needing shared overview analytics.',
    features: ['Multi-doctor scheduling', 'Team workspace roles', 'Live overview & analytics', 'Priority onboarding support'],
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For multi-department hospitals requiring custom tenancy and SLA.',
    features: ['Unlimited doctors', 'Unlimited staff seats', 'Role-based access control', 'Dedicated support + SLA'],
    featured: false,
  },
];

const PlansSection = () => (
  <section id="plans" className="site-section site-section-alt" style={{ scrollMarginTop: '80px' }}>
    <div className="site-container">
      <Motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="section-header"
      >
        <span className="section-eyebrow">Subscription Plans</span>
        <h2 className="section-title">
          Pricing <span className="teal-text">Launching Soon</span>
        </h2>
        <p className="section-lead">
          SaaS plans are currently being finalized for upcoming hospital rollouts. Contact our team for early onboarding.
        </p>
      </Motion.div>

      <Motion.div
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.55, ease: EASE_OUT }}
        className="plans-lock-wrap"
      >
        <div className="plans-grid plans-grid-blurred" aria-hidden="true">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`minimal-card plan-card ${plan.featured ? 'featured' : ''}`}
            >
              <div className="plan-card-head">
                <div>
                  <h3 className="plan-name">{plan.name}</h3>
                  <p className="plan-desc">{plan.desc}</p>
                </div>
                {plan.featured && <span className="plan-badge">Popular</span>}
              </div>

              <div className="plan-price-row">
                <span className="plan-price">{plan.price}</span>
                {plan.period && <span className="plan-period">{plan.period}</span>}
              </div>

              <ul className="plan-features">
                {plan.features.map((feat) => (
                  <li key={feat}>
                    <Check size={16} strokeWidth={2.5} className="teal-text" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <span className={plan.featured ? 'plan-btn-primary' : 'plan-btn-secondary'}>
                <span>Coming Soon</span>
                <ArrowRight size={15} />
              </span>
            </div>
          ))}
        </div>

        <div className="plans-lock-overlay">
          <div className="plans-lock-card">
            <div className="icon-chip" style={{ margin: '0 auto 0.9rem' }}>
              <Lock size={18} />
            </div>
            <h3>Plans Not Revealed Yet</h3>
            <p>
              Our SaaS pricing tiers are under wraps ahead of rollout. Contact our team for early hospital onboarding and custom pricing.
            </p>
            <div className="plans-lock-actions">
              <a href="#contact" className="plan-btn-primary">
                <span>Book Demo</span>
                <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </Motion.div>
    </div>
  </section>
);

const CONTACT_ITEMS = [
  {
    icon: Mail,
    val: 'connect@carenexxa.com',
    href: 'mailto:connect@carenexxa.com',
  },
  {
    icon: MapPin,
    val: 'Cerebrum IT Park, B3, Pune, India',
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
    window.location.href = `mailto:connect@carenexxa.com?subject=${subject}&body=${body}`;
    setStatus({
      type: 'success',
      text: 'Opening your email app addressed to connect@carenexxa.com.',
    });
  };

  return (
    <section id="contact" className="site-section" style={{ scrollMarginTop: '80px' }}>
      <div className="site-container">
        <div className="support-contact-grid">
          {/* Left Column: Heading + Bottom-Aligned Contact Info */}
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.55, ease: EASE_OUT }}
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
              {CONTACT_ITEMS.map((item) => (
                <a
                  key={item.val}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="support-contact-row"
                >
                  <span className="support-contact-icon">
                    <item.icon size={16} strokeWidth={2} />
                  </span>
                  <span>{item.val}</span>
                </a>
              ))}
            </div>
          </Motion.div>

          {/* Right Column: Soft Gray Card with White Inputs */}
          <Motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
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

const Home = () => (
  <Motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <HeroSection />
    <AboutSection />
    <Services />
    <PlansSection />
    <ContactSection />

    <footer className="site-footer">
      <div className="site-container">
        <Motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="footer-cta-banner"
        >
          <div>
            <h3>Ready to modernize your hospital front desk?</h3>
            <p>Streamline patient registration, doctor scheduling, and printable INR billing in one SaaS workspace.</p>
          </div>
          <div className="footer-cta-actions">
            <a href="#contact" className="plan-btn-primary">
              <span>Book Demo</span>
              <ArrowRight size={15} />
            </a>
            <Link to="/bill" className="plan-btn-secondary">
              <span>Sample A4 Invoice</span>
            </Link>
          </div>
        </Motion.div>

        <div className="footer-grid">
          <div className="footer-brand-col">
            <div className="minimal-nav-brand" style={{ marginBottom: '0.85rem' }}>
              <Activity size={20} strokeWidth={2.25} className="teal-text" />
              <span>CareNexxa</span>
            </div>
            <p className="footer-tagline">
              Calm, dependable front-desk operations—from single-pass patient intake to printable INR invoices.
            </p>
            <div className="footer-contact-mini">
              <a href="mailto:connect@carenexxa.com">connect@carenexxa.com</a>
              <span>·</span>
              <a href="tel:+918767878004">+91 87 67 87 8004</a>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Navigation</h4>
            <div className="footer-links">
              <a href="#home" className="footer-link">Home</a>
              <a href="#about" className="footer-link">About</a>
              <a href="#services" className="footer-link">Services</a>
              <a href="#plans" className="footer-link">Plans</a>
              <a href="#contact" className="footer-link">Contact</a>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Platform</h4>
            <div className="footer-links">
              <a href="#services" className="footer-link">Patient Registry</a>
              <a href="#services" className="footer-link">Visit Scheduling</a>
              <Link to="/bill" className="footer-link">Sample A4 Invoice</Link>
              <a href="#contact" className="footer-link">Contact Sales</a>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Platform Standards</h4>
            <ul className="footer-standards">
              <li>Hospital-scoped workspaces</li>
              <li>IST (Asia/Kolkata) scheduling</li>
              <li>INR (₹) A4 print invoices</li>
              <li>Role-based pilot access</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} CareNexxa. All rights reserved.</p>
          <span className="footer-note">Pune, India · Pilot policy &amp; terms provided at onboarding</span>
        </div>
      </div>
    </footer>
  </Motion.main>
);

export default Home;
