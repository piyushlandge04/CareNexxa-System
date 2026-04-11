import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import {
  Activity,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import HospitalBill from './components/HospitalBill';

const Navbar = () => {
  const location = useLocation();
  const [activeSection, setActiveSection] = useState('/');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      if (window.scrollY < 100) {
        setActiveSection('/');
        return;
      }

      const sections = ['about', 'services', 'plans', 'contact'];
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 150 && rect.bottom >= 150) {
            setActiveSection(section);
            return;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { name: 'Home', path: '/', hash: '' },
    { name: 'About Us', path: '/', hash: '#about' },
    { name: 'Services', path: '/', hash: '#services' },
    { name: 'Plans', path: '/', hash: '#plans' },
    { name: 'Contact', path: '/', hash: '#contact' },
  ];

  const handleLinkClick = (e, link) => {
    setIsMobileMenuOpen(false);

    if (link.path === '/' && !link.hash) {
      if (location.pathname === '/') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        window.history.replaceState(null, '', '/');
        setActiveSection('/');
      }
      return;
    }

    if (link.hash && location.pathname === '/') {
      e.preventDefault();
      const element = document.getElementById(link.hash.substring(1));
      if (element) {
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
        window.history.pushState(null, '', `/${link.hash}`);
        setActiveSection(link.hash.substring(1));
      }
    }
  };

  const hideNavOn = ['/login', '/dashboard', '/signup'];
  if (hideNavOn.includes(location.pathname)) return null;

  return (
    <>
      <nav className={`nav-container ${isScrolled ? 'scrolled' : ''}`}>
        <Link
          to="/"
          onClick={(e) => handleLinkClick(e, { path: "/", hash: '', name: 'Home' })}
          style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}
        >
          <div className="teal-text"><Activity size={28} /></div>
          <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--secondary)', letterSpacing: '-0.03em' }}>CareNexxa</span>
        </Link>

        <div className="desktop-only" style={{ visibility: hideNavOn.includes(location.pathname) ? 'hidden' : 'visible', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div className="desktop-links" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {links.map((link) => {
              let isActive = false;
              if (location.pathname === '/' || true) {
                if (link.hash) {
                  isActive = activeSection === link.hash.substring(1);
                } else {
                  isActive = activeSection === '/';
                }
              }

              return (
                <div key={link.name} style={{ position: 'relative' }}>
                  <Link
                    to={link.path}
                    onClick={(e) => handleLinkClick(e, link)}
                    className={`nav-link ${isActive ? 'active' : ''}`}
                  >
                    {link.name}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }} className="desktop-only">
          <Link to="/login" className="btn-primary" style={{ padding: '0.6rem 1.75rem', fontSize: '0.95rem', borderRadius: '1rem', boxShadow: '0 8px 20px rgba(26, 188, 156, 0.2)' }}>
            Login
          </Link>
        </div>

        <button
          className="mobile-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'none' }}
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
            className="glass"
            style={{
              position: 'fixed', top: '7rem', left: '1.5rem', right: '1.5rem',
              borderRadius: '2.5rem', padding: '2rem', zIndex: 1999,
              boxShadow: '0 30px 60px rgba(0,0,0,0.1)'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {links.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={(e) => handleLinkClick(e, link)}
                  style={{
                    padding: '1.25rem', borderRadius: '1.5rem', background: 'rgba(255,255,255,0.5)',
                    color: activeSection === link.hash.substring(1) ? 'var(--primary)' : '#1e293b',
                    fontWeight: 800, fontSize: '1.1rem',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}
                >
                  {link.name} <ChevronRight size={18} color="var(--primary)" />
                </Link>
              ))}
              <div style={{ height: '1px', background: 'rgba(0,0,0,0.05)', margin: '0.5rem 0' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="btn-primary"
                  style={{
                    padding: '1.25rem', borderRadius: '1.5rem',
                    fontWeight: 800, fontSize: '1.1rem',
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    boxShadow: '0 10px 20px rgba(26, 188, 156, 0.2)'
                  }}
                >
                  Login
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 1100px) {
          .desktop-links, .desktop-only { display: none !important; }
          .mobile-toggle { display: block !important; }
          .nav-container { padding: 0 1.25rem !important; height: 3.8rem !important; width: calc(100% - 2.5rem) !important; top: 1.25rem !important; }
        }
        .nav-container.scrolled {
          height: 3.6rem !important;
          top: 1.25rem !important;
          box-shadow: 0 20px 50px rgba(0,0,0,0.06) !important;
        }
      `}</style>
    </>
  );
};

const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 500) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const hideOn = ['/login', '/dashboard', '/signup'];
  if (hideOn.includes(location.pathname)) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          onClick={scrollToTop}
          className="glass"
          style={{
            position: "fixed", bottom: "2rem", right: "2rem",
            width: "3.5rem", height: "3.5rem",
            borderRadius: "50%", zIndex: 1000,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "var(--primary)", border: "1px solid var(--glass-border)",
            cursor: "pointer", boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
          }}
        >
          <ChevronRight size={24} style={{ transform: "rotate(-90deg)" }} />
        </motion.button>
      )}
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <Navbar />
      <BackToTop />
      <Routes>
        <Route path="/" element={<Home key="home" />} />
        <Route path="/login" element={<Login key="login" />} />
        <Route path="/signup" element={<Signup key="signup" />} />
        <Route path="/dashboard" element={<Dashboard key="dashboard" />} />
        <Route path="/bill" element={<HospitalBill key="bill" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
