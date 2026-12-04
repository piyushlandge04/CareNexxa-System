import React, { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { motion as Motion, AnimatePresence } from 'framer-motion';

import Navbar from './components/Navbar';
import Home from './pages/Home';

const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const HospitalBill = lazy(() => import('./components/HospitalBill'));

const ScrollToTopOnRouteChange = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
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

  const hideOn = ['/login', '/dashboard', '/signup', '/bill'];
  if (hideOn.includes(location.pathname)) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <Motion.button
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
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
    <Router>
      <ScrollToTopOnRouteChange />
      <Navbar />
      <BackToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home key="home" />} />
          <Route path="/login" element={<Login key="login" />} />
          <Route path="/signup" element={<Signup key="signup" />} />
          <Route path="/dashboard" element={<Dashboard key="dashboard" />} />
          <Route path="/bill" element={<HospitalBill key="bill" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
