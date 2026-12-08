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
const AccountVerify = lazy(() => import('./pages/AccountVerify'));
const HospitalLanding = lazy(() => import('./pages/HospitalLanding'));
const HospitalOnboarding = lazy(() => import('./pages/HospitalOnboarding'));
const WorkspaceDashboard = lazy(() => import('./pages/WorkspaceDashboard'));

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

const isMarketingHidden = (pathname) =>
  pathname === '/bill' ||
  pathname === '/login' ||
  pathname === '/register' ||
  pathname === '/verify' ||
  pathname === '/onboarding' ||
  pathname.startsWith('/hospital') ||
  pathname.startsWith('/account') ||
  pathname.startsWith('/workspace');

const ScrollProgressBar = () => {
  const location = useLocation();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (isMarketingHidden(location.pathname)) return null;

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

  if (isMarketingHidden(location.pathname)) return null;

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
            <Route path="/register" element={<Login key="register" initialMode="signup" />} />
            <Route path="/login" element={<Login key="login" initialMode="login" />} />
            <Route path="/verify" element={<AccountVerify key="verify" />} />
            <Route path="/account" element={<HospitalLanding key="account-overview" section="overview" />} />
            <Route path="/account/profile" element={<HospitalLanding key="account-profile" section="profile" />} />
            <Route path="/account/clinic" element={<HospitalLanding key="account-clinic" section="clinic" />} />
            <Route path="/account/subscription" element={<HospitalLanding key="account-subscription" section="subscription" />} />
            <Route path="/account/payments" element={<HospitalLanding key="account-payments" section="payments" />} />
            <Route path="/account/settings" element={<HospitalLanding key="account-settings" section="settings" />} />
            <Route path="/account/support" element={<HospitalLanding key="account-support" section="support" />} />
            <Route path="/hospital" element={<Navigate to="/account" replace />} />
            <Route path="/onboarding" element={<HospitalOnboarding key="onboarding" />} />
            <Route path="/workspace/setup" element={<HospitalOnboarding key="workspace-setup" />} />
            <Route path="/workspace/dashboard" element={<WorkspaceDashboard key="workspace-dashboard" />} />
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
