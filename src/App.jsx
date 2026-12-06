import React, { Suspense, lazy, useState, useEffect } from 'react';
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
import Home from './pages/Home';

const HospitalBill = lazy(() => import('./components/HospitalBill'));
const Login = lazy(() => import('./pages/Login'));
const HospitalLanding = lazy(() => import('./pages/HospitalLanding'));
const DeskDashboard = lazy(() => import('./pages/DeskDashboard'));
const DoctorDashboard = lazy(() => import('./pages/DoctorDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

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
        const top = target.getBoundingClientRect().top + window.scrollY - 76;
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
        const top = target.getBoundingClientRect().top + window.scrollY - 76;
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

  if (['/bill', '/hospital/bill', '/hospital/desk', '/hospital/doctor', '/hospital/admin', '/login', '/hospital'].includes(location.pathname)) return null;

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

  if (['/bill', '/hospital/bill', '/hospital/desk', '/hospital/doctor', '/hospital/admin', '/login', '/hospital'].includes(location.pathname)) return null;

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

const RouteFallback = () => (
  <div className="route-loading-fallback" role="status" aria-live="polite">
    Loading CareNexxa...
  </div>
);

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <ScrollToTopOnRouteChange />
        <SmoothAnchorScroll />
        <ScrollProgressBar />
        <Navbar />
        <BackToTop />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home key="home" />} />
            <Route path="/login" element={<Login key="login" />} />
            <Route path="/hospital" element={<HospitalLanding key="hospital" />} />
            <Route path="/hospital/desk" element={<DeskDashboard key="hospital-desk" />} />
            <Route path="/hospital/doctor" element={<DoctorDashboard key="hospital-doctor" />} />
            <Route path="/hospital/admin" element={<AdminDashboard key="hospital-admin" />} />
            <Route path="/hospital/bill" element={<HospitalBill key="hospital-bill" isWorkspaceBill />} />
            <Route path="/bill" element={<HospitalBill key="bill" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </MotionConfig>
  );
}

export default App;
