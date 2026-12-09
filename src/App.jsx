import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import {
  motion as Motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
} from 'framer-motion';

import Navbar from './components/Navbar';
import AuthSplitLayout from './components/AuthSplitLayout';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import ClinicPortal from './pages/ClinicPortal';
import Home from './pages/Home';

const isAuthRoute = (pathname) =>
  pathname === '/login' ||
  pathname === '/register' ||
  pathname === '/signup' ||
  pathname.startsWith('/dashboard') ||
  pathname.startsWith('/account');

const getNavOffset = () => {
  const headerEl = document.querySelector('.minimal-nav-header');
  return headerEl ? Math.floor(headerEl.getBoundingClientRect().height) : 68;
};

const ScrollToTopOnRouteChange = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const target = document.getElementById(hash.slice(1));
    if (target) {
      setTimeout(() => {
        const navOffset = getNavOffset();
        const top = Math.ceil(target.getBoundingClientRect().top + window.scrollY - navOffset);
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }, 60);
    }
  }, [pathname, hash]);

  return null;
};

const SmoothAnchorScroll = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname !== '/') return undefined;

    const handleAnchorClick = (e) => {
      if (e.defaultPrevented) return;
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const id = href.slice(1);
      if (id === 'home') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.history.replaceState(null, '', '/');
        return;
      }

      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        const navOffset = getNavOffset();
        const top = Math.ceil(target.getBoundingClientRect().top + window.scrollY - navOffset);
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        window.history.pushState(null, '', `/#${id}`);
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, [pathname]);

  return null;
};

const ScrollProgressBar = () => {
  const location = useLocation();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (isAuthRoute(location.pathname)) return null;

  return <Motion.div className="scroll-progress-bar no-print" style={{ scaleX }} aria-hidden="true" />;
};

const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 500);
    };
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  if (isAuthRoute(location.pathname)) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <Motion.button
          initial={{ opacity: 0, scale: 0.85, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 16 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.94 }}
          onClick={scrollToTop}
          aria-label="Back to top"
          className="glass"
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            width: '3.25rem',
            height: '3.25rem',
            borderRadius: '50%',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)',
            border: '1px solid rgba(15, 23, 42, 0.08)',
            cursor: 'pointer',
            boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          }}
        >
          <ChevronRight size={22} style={{ transform: 'rotate(-90deg)' }} />
        </Motion.button>
      )}
    </AnimatePresence>
  );
};

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <Router>
          <ScrollToTopOnRouteChange />
          <SmoothAnchorScroll />
          <ScrollProgressBar />
          <Navbar />
          <BackToTop />
          <Routes>
            <Route path="/" element={<Home key="home" />} />
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <AuthSplitLayout />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <AuthSplitLayout />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicOnlyRoute>
                  <AuthSplitLayout />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <ClinicPortal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <ClinicPortal />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
