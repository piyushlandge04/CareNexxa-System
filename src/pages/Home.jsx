import React, { useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import {
  Activity,
  ShieldCheck,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Cpu,
  Monitor,
  Zap,
  Check,
  Building2,
  CalendarCheck,
  Users
} from 'lucide-react';

const HeroSection = () => (
  <section id="home" className="hero-container fade-in" style={{ height: '100vh', padding: '0 2rem', position: 'relative', scrollMarginTop: '100px' }}>
    <div className="hero-bg" />
    <div className="hero-overlay" />

    <div style={{ maxWidth: '1000px', zIndex: 1 }}>
      <span className="badge" style={{ marginBottom: '1.25rem' }}>Best Care for You</span>
      <h1 style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', marginBottom: '1.25rem', lineHeight: 1.1 }}>
        Helping You <br />
        <span className="teal-text">Feel Better</span> Every Day.
      </h1>
      <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
        World-class healthcare technology and precision care for your total well-being.
      </p>

      <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center' }}>
        <a href="#contact" className="btn-primary">
          Contact Us
        </a>
        <a href="#services" className="btn-outline">
          Our Services
        </a>
      </div>
    </div>
  </section>
);

const Services = () => (
  <section id="services" style={{ padding: '8rem 2rem 4rem', background: 'var(--surface)', scrollMarginTop: '100px' }}>
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6 }}
        style={{ textAlign: 'center', marginBottom: '4rem', marginTop: '1rem' }}
      >
        <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>How We Can Help</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
          We offer many ways to take care of your health with kindness and precision, leaving no room for compromise.
        </p>
      </motion.div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '2rem',
        alignItems: 'stretch'
      }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          whileHover={{ y: -10 }}
          className="glass-card"
          style={{ padding: '2.5rem', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', display: 'flex', flexDirection: 'column' }}
        >
          <div className="teal-text" style={{ marginBottom: '1.5rem' }}><Activity size={40} /></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1.1rem' }}>Comprehensive Care</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, flexGrow: 1, fontSize: '0.95rem' }}>Full-spectrum healthcare management for all patient needs, ensuring a streamlined experience from intake to recovery.</p>
          <div style={{ marginTop: '2rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>Explore Care <ArrowRight size={18} /></div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.2 }}
          whileHover={{ y: -10 }}
          className="glass-card"
          style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column' }}
        >
          <div className="teal-text" style={{ marginBottom: '1.5rem' }}><Monitor size={40} /></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1.1rem' }}>Advanced Workflow</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, flexGrow: 1, fontSize: '0.95rem' }}>Digitally native clinical workflows that reduce wait times and eliminate paperwork for both doctors and patients.</p>
          <div style={{ marginTop: '2rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>See Workflow <ArrowRight size={18} /></div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileHover={{ y: -10 }}
          className="glass-card"
          style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column' }}
        >
          <div className="teal-text" style={{ marginBottom: '1.5rem' }}><Zap size={40} /></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1.1rem' }}>Modern Diagnostics</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, flexGrow: 1, fontSize: '0.95rem' }}>Access to high-precision diagnostic tools and real-time lab reporting integrated directly into your patient profile.</p>
          <div style={{ marginTop: '2rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>Lab Services <ArrowRight size={18} /></div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.4 }}
          whileHover={{ y: -10 }}
          className="glass-card"
          style={{ padding: '2.5rem', background: 'var(--primary)', color: 'white', display: 'flex', flexDirection: 'column', border: 'none' }}
        >
          <div style={{ color: 'white', marginBottom: '1.5rem' }}><ShieldCheck size={40} /></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'white' }}>Membership Plans</h3>
          <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.6, flexGrow: 1, fontSize: '0.95rem' }}>Unlock premium healthcare benefits with our exclusive membership options. Get priority access to top clinicians and specialized diagnostic services.</p>
          <div style={{ marginTop: '2rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>View Plans <ArrowRight size={18} /></div>
        </motion.div>
      </div>
    </div>
  </section>
);


const ContactSection = () => {
  return (
    <section id="contact" style={{ padding: '5rem 2.5rem', background: 'var(--background)', scrollMarginTop: '100px', position: 'relative', overflow: 'hidden' }}>
      <div style={{
        position: 'absolute',
        top: '10%',
        right: '-10%',
        width: '400px',
        height: '400px',
        background: 'rgba(26, 188, 156, 0.05)',
        filter: 'blur(100px)',
        borderRadius: '50%',
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      <div style={{ maxWidth: '1100px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <div style={{ marginBottom: '2.5rem', textAlign: 'left' }}>
          <span className="badge" style={{ marginBottom: '1rem' }}>Get in Touch</span>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '0.75rem', fontWeight: 800 }}>Let's <span className="teal-text">Connect</span></h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '500px' }}>Our team is ready to answer all your questions.</p>
        </div>

        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '2rem'
            }}
          >
            {[
              { icon: Mail, label: 'Email Support', val: 'support@carenaxxa.com', sub: 'Response within 2 hours', href: 'mailto:support@carenaxxa.com', color: '#1abc9c' },
              { icon: Phone, label: 'Direct Helpline', val: '+91 87 67 87 8004', sub: 'Available Mon-Sat 9am-6pm', href: 'tel:+918767878004', color: '#3498db' },
              { icon: MapPin, label: 'Headquarters', val: 'Pune, India', sub: 'Cerebrum IT Park, B3', href: 'https://maps.app.goo.gl/hwGqrgYc5XPKnFdJ6', color: '#e67e22' }
            ].map((info, idx) => (
              <motion.a
                key={idx}
                href={info.href}
                whileHover={{ y: -8, boxShadow: 'var(--shadow-lg)', backgroundColor: '#fff' }}
                className="glass-card"
                style={{
                  padding: '2.5rem',
                  textAlign: 'center',
                  textDecoration: 'none',
                  color: 'inherit',
                  background: 'var(--surface)',
                  border: '1px solid var(--glass-border)',
                  borderTop: `4px solid ${info.color}`,
                  transition: 'var(--transition)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <div style={{
                  color: info.color,
                  background: `${info.color}10`,
                  padding: '1.25rem',
                  borderRadius: '1.5rem',
                  marginBottom: '1.5rem',
                  boxShadow: `0 4px 12px ${info.color}15`
                }}>
                  <info.icon size={30} />
                </div>
                <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{info.label}</p>
                <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '0.5rem' }}>{info.val}</p>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>{info.sub}</p>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const StatCard = ({ number, suffix, label, icon: IconComponent, delay, isDecimal = false }) => {
  const Icon = IconComponent;

  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const targetValue = parseFloat(number.toString().replace(/,/g, ''));

  useEffect(() => {
    let observer;
    const elementId = `stat-${label.replace(/\s+/g, '')}`;
    const el = document.getElementById(elementId);

    if (el) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            let start = 0;
            const duration = 2000;
            const steps = duration / 20;
            const stepValue = targetValue / steps;

            const timer = setInterval(() => {
              start += stepValue;
              if (start >= targetValue) {
                setCount(targetValue);
                clearInterval(timer);
              } else {
                setCount(start);
              }
            }, 20);
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(el);
    }

    return () => observer && observer.disconnect();
  }, [targetValue, hasAnimated, label]);

  return (
    <motion.div
      id={`stat-${label.replace(/\s+/g, '')}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      className="glass-card"
      style={{
        padding: '2rem 1.5rem',
        textAlign: 'center',
        background: 'var(--surface)',
        border: '1px solid var(--glass-border)',
        boxShadow: 'var(--shadow-premium)'
      }}
    >
      <div style={{ color: 'var(--primary)', marginBottom: '0.85rem' }}><Icon size={28} /></div>
      <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
        {isDecimal ? count.toFixed(1) : Math.floor(count).toLocaleString()}{suffix}
      </div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </div>
    </motion.div>
  );
};

const AboutSection = () => (
  <section id="about" style={{ padding: '6.5rem 2rem 8rem', background: 'var(--background)', scrollMarginTop: '100px', position: 'relative', overflow: 'hidden' }}>
    <div style={{
      position: 'absolute',
      top: '50%',
      right: '5%',
      transform: 'translateY(-50%)',
      width: '300px',
      height: '300px',
      background: 'var(--primary)',
      opacity: 0.06,
      filter: 'blur(80px)',
      borderRadius: '50%',
      zIndex: 0,
      pointerEvents: 'none'
    }} />

    <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '5rem', alignItems: 'center' }}>

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', fontWeight: 800, lineHeight: 1.1 }}>
            Kind Care. <br /><span className="teal-text">Better Health.</span>
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '3rem' }}>
            CareNexxa is a leading health management platform. We work hard to improve lives by combining smart SaaS tools with the best medical knowledge — helping hospitals run better, faster, and safer.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
            {[
              {
                icon: ShieldCheck,
                title: "Safe & Trusted Platform",
                desc: "CareNexxa is built with enterprise-grade security. Your hospital data is encrypted, isolated per tenant, and always protected."
              },
              {
                icon: Cpu,
                title: "Intelligent Clinical Tools",
                desc: "From smart appointment scheduling to automated billing and real-time analytics — we give your team the tools to deliver better care."
              }
            ].map((card, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + (idx * 0.1) }}
                whileHover={{ y: -4, boxShadow: 'var(--shadow-lg)', transition: { duration: 0.3 } }}
                className="glass-card"
                style={{
                  display: 'flex',
                  gap: '1.25rem',
                  padding: '1.75rem',
                  background: 'var(--surface)',
                  borderLeft: '4px solid var(--primary)',
                  transition: 'var(--transition)'
                }}
              >
                <div style={{ color: 'var(--primary)', background: 'rgba(26, 188, 156, 0.1)', padding: '0.75rem', borderRadius: '1rem', alignSelf: 'flex-start' }}>
                  <card.icon size={26} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--secondary)' }}>{card.title}</h4>
                  <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
                    {card.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'relative' }}
        >
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '1.5rem',
            position: 'relative',
            zIndex: 1
          }}>
            <StatCard icon={Building2} number="500" suffix="+" label="Hospitals Onboarded" delay={0.15} />
            <StatCard icon={CalendarCheck} number="50000" suffix="+" label="Appointments Managed" delay={0.3} />
            <StatCard icon={Activity} number="99.9" suffix="%" label="Platform Uptime" delay={0.45} isDecimal={true} />
            <StatCard icon={Users} number="10000" suffix="+" label="Patients Managed" delay={0.6} />
          </div>
        </motion.div>

      </div>
    </div>
  </section>
);

const Home = () => {

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <HeroSection />
      <AboutSection />
      <Services />

      <section id="plans" style={{ padding: '6rem 2rem 4rem', background: 'var(--background)', scrollMarginTop: '100px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2 style={{ fontSize: '3.5rem', marginBottom: '1.25rem', fontWeight: 800 }}>Subscription <span className="teal-text">Plans</span></h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
              Scale up your hospital with the CareNexxa system. Start today and grow fast.
            </p>
          </motion.div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem',
            alignItems: 'stretch'
          }}>
            {[
              {
                name: 'Basic Plan',
                price: '₹999',
                period: '/mo',
                feat: ['1 Doctor account', '1 Staff account', 'Full Analytics', 'Billing & Invoicing', 'Appointment Booking', 'Standard Support'],
                icon: <Activity size={40} />,
                cta: 'Choose Basic'
              },
              {
                name: 'Pro Plan',
                price: '₹1,499',
                period: '/mo',
                feat: ['Up to 2 Doctors', '2 Staff accounts', 'Advanced Analytics', 'Billing & Invoicing', 'Appointment Booking', 'Priority Support'],
                icon: <ShieldCheck size={40} />,
                bg: 'var(--primary)',
                color: 'white',
                cta: 'Get Started'
              },
              {
                name: 'Enterprise',
                price: 'Custom',
                feat: ['Unlimited Doctors', 'Unlimited Staff', 'Analytics dashboard', 'Billing & invoicing', 'Appointment booking', 'Dedicated support + SLA'],
                icon: <Monitor size={40} />,
                cta: 'Talk to Us'
              }
            ].map((plan, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -10 }}
                className="glass-card"
                style={{
                  padding: '2.5rem 1.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  background: plan.bg || 'var(--surface)',
                  color: plan.color || 'inherit',
                  border: plan.color ? 'none' : '1px solid var(--glass-border)',
                }}
              >
                <div style={{ color: plan.color ? 'white' : 'var(--primary)', marginBottom: '1.5rem' }}>{plan.icon}</div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', color: plan.color ? 'white' : 'var(--secondary)' }}>{plan.name}</h3>

                <div style={{ marginBottom: '2rem' }}>
                  <span style={{ fontSize: '1.75rem', fontWeight: 800, color: plan.color ? 'white' : 'var(--secondary)' }}>
                    {plan.price} <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>{plan.period}</span>
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', flexGrow: 1, marginBottom: '2.5rem' }}>
                  {plan.feat.map((f, fi) => (
                    <div key={fi} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', color: plan.color ? 'rgba(255,255,255,0.9)' : 'var(--text-main)', fontSize: '0.9rem', fontWeight: 500 }}>
                      <Check size={16} strokeWidth={3} color={plan.color ? 'white' : 'var(--primary)'} style={{ marginTop: '0.1rem' }} /> {f}
                    </div>
                  ))}
                </div>

                <div style={{
                  marginTop: 'auto',
                  fontWeight: 700,
                  color: plan.color ? 'white' : 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer'
                }}>
                  <a href="#contact" style={{ color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', fontSize: '1rem' }}>
                    {plan.cta} <ArrowRight size={20} />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />

      <footer style={{ background: 'var(--surface)', padding: '5rem 2rem 3rem', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '4rem', marginBottom: '4rem' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', cursor: 'pointer' }}>
                <div style={{ background: 'var(--primary)', color: '#fff', padding: '0.4rem', borderRadius: '0.75rem' }}>
                  <Activity size={20} />
                </div>
                <span style={{ fontSize: '1.4rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--secondary)' }}>CareNexxa</span>
              </div>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.95rem', maxWidth: '320px' }}>
                Advanced healthcare, dedicated to your well-being.
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '1.05rem', marginBottom: '1.5rem', color: 'var(--secondary)', fontWeight: 600 }}>Quick Links</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {['Home', 'About Us', 'Services', 'Plans'].map(link => (
                  <a key={link} href={`#${link.toLowerCase().replace(' ', '')}`} style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }} className="footer-link">
                    {link}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '1.05rem', marginBottom: '1.5rem', color: 'var(--secondary)', fontWeight: 600 }}>Services</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {['Clinic Operations', 'Patient Records', 'Digital Prescriptions', 'Revenue Analytics', 'Billing Systems'].map(service => (
                  <span key={service} style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {service}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '2rem', borderTop: '2px solid #dfe3e8', marginTop: '4rem', opacity: 1 }}>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              © {new Date().getFullYear()} CareNexxa. All rights reserved.
            </p>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer' }}>Privacy Policy</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer' }}>Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </motion.main>
  );
};

export default Home;
