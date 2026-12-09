import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity, Menu, X } from 'lucide-react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/useAuth';

const NAV_LINKS = [
  { name: 'Home', path: '/', hash: '', sectionId: 'home' },
  { name: 'About', path: '/', hash: '#about', sectionId: 'about' },
  { name: 'Services', path: '/', hash: '#services', sectionId: 'services' },
  { name: 'Plans', path: '/', hash: '#plans', sectionId: 'plans' },
  { name: 'Contact Us', path: '/', hash: '#contact', sectionId: 'contact' },
];

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState('home');
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const programmaticScrollUntilRef = useRef(0);

  const isHidden =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/signup' ||
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/account');
  const isMobileMenuOpen = menuOpenPath === location.pathname;

  const toggleMobileMenu = () => {
    setMenuOpenPath((prev) => (prev === location.pathname ? null : location.pathname));
  };

  useEffect(() => {
    if (isHidden) return undefined;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 16);

      if (Date.now() < programmaticScrollUntilRef.current) {
        return;
      }

      if (scrollY < 120) {
        setActiveSection('home');
        return;
      }

      const headerEl = document.querySelector('.minimal-nav-header');
      const navHeight = headerEl ? Math.floor(headerEl.getBoundingClientRect().height) : 68;
      const viewportFocus = navHeight + 16;

      for (let i = NAV_LINKS.length - 1; i >= 0; i -= 1) {
        const { sectionId } = NAV_LINKS[i];
        const el = document.getElementById(sectionId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= viewportFocus && rect.bottom > navHeight + 16) {
            setActiveSection(sectionId);
            return;
          }
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHidden, location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpenPath(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (isHidden) return null;

  const scrollToSection = (sectionId) => {
    programmaticScrollUntilRef.current = Date.now() + 650;
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.replaceState(null, '', '/');
      setActiveSection('home');
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      const headerEl = document.querySelector('.minimal-nav-header');
      const navOffset = headerEl ? Math.floor(headerEl.getBoundingClientRect().height) : 68;
      const top = Math.ceil(element.getBoundingClientRect().top + window.scrollY - navOffset);
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      window.history.pushState(null, '', `/#${sectionId}`);
      setActiveSection(sectionId);
    }
  };

  const handleLinkClick = (e, link) => {
    setMenuOpenPath(null);

    if (location.pathname === '/') {
      e.preventDefault();
      scrollToSection(link.sectionId);
    } else {
      e.preventDefault();
      navigate(link.path);
      setTimeout(() => scrollToSection(link.sectionId), 80);
    }
  };

  return (
    <>
      <header className={`minimal-nav-header ${isScrolled ? 'scrolled' : ''}`}>
        <nav className="minimal-nav" aria-label="Primary Navigation">
          <Link
            to="/"
            onClick={(e) => handleLinkClick(e, NAV_LINKS[0])}
            className="minimal-nav-brand"
          >
            <Activity size={20} strokeWidth={2.25} className="teal-text" />
            <span>CareNexxa</span>
          </Link>

          <div className="minimal-nav-links" role="menubar">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === '/' && activeSection === link.sectionId;
              return (
                <Link
                  key={link.name}
                  to={link.hash ? `/${link.hash}` : '/'}
                  onClick={(e) => handleLinkClick(e, link)}
                  className={`minimal-nav-link ${isActive ? 'active' : ''}`}
                  role="menuitem"
                >
                  <span>{link.name}</span>
                  {isActive && (
                    <Motion.span
                      layoutId="minimalNavUnderline"
                      className="minimal-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="minimal-nav-actions">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    navigate('/');
                  }}
                  className="minimal-nav-login"
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                >
                  Sign Out
                </button>
                <Link to="/dashboard" className="minimal-nav-cta">
                  Portal
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="minimal-nav-login">
                  Login
                </Link>
                <a
                  href="#contact"
                  onClick={(e) => handleLinkClick(e, NAV_LINKS[4])}
                  className="minimal-nav-cta"
                >
                  Book Demo
                </a>
              </>
            )}
          </div>

          <button
            type="button"
            className="minimal-nav-toggle"
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <Motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="minimal-mobile-menu"
              role="dialog"
              aria-label="Mobile Navigation"
            >
              <div className="minimal-mobile-links">
                {NAV_LINKS.map((link) => {
                  const isActive = location.pathname === '/' && activeSection === link.sectionId;
                  return (
                    <Link
                      key={link.name}
                      to={link.hash ? `/${link.hash}` : '/'}
                      onClick={(e) => handleLinkClick(e, link)}
                      className={`minimal-mobile-link ${isActive ? 'active' : ''}`}
                    >
                      {link.name}
                    </Link>
                  );
                })}
              </div>

              <div className="minimal-mobile-actions">
                {isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpenPath(null);
                        await signOut();
                        navigate('/');
                      }}
                      className="minimal-mobile-login"
                    >
                      Sign Out
                    </button>
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpenPath(null)}
                      className="minimal-mobile-cta"
                    >
                      Portal
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMenuOpenPath(null)}
                      className="minimal-mobile-login"
                    >
                      Login
                    </Link>
                    <a
                      href="#contact"
                      onClick={(e) => handleLinkClick(e, NAV_LINKS[4])}
                      className="minimal-mobile-cta"
                    >
                      Book Demo
                    </a>
                  </>
                )}
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

export default Navbar;
