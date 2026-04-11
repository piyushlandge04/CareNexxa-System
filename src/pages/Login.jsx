import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { Mail, Lock, ArrowRight, Activity, AlertCircle, Globe, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const cardRef = useRef(null);

  // Smooth Motion Values for 3D Tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseX = useSpring(x, { stiffness: 150, damping: 40 });
  const mouseY = useSpring(y, { stiffness: 150, damping: 40 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Calculate rotation (-10 to 10 degrees)
    x.set((e.clientY - centerY) / 25);
    y.set((centerX - e.clientX) / 25);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleAuth = (e) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        position: 'relative',
        overflow: 'hidden',
        background: '#0a0f1e', // Ultra dark blue for depth
      }}
    >
      {/* Liquid Background Blobs */}
      <motion.div
        animate={{
          scale: [1, 1.4, 1],
          x: [0, 80, 0],
          y: [0, 40, 0],
          rotate: [0, 45, 0]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: 'absolute',
          top: '-15%',
          left: '-10%',
          width: '700px',
          height: '700px',
          background: 'radial-gradient(circle, rgba(26, 188, 156, 0.1) 0%, transparent 70%)',
          filter: 'blur(100px)',
          zIndex: 0
        }}
      />
      <motion.div
        animate={{
          scale: [1.3, 1, 1.3],
          x: [0, -60, 0],
          y: [0, -40, 0],
          rotate: [0, -30, 0]
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: 'absolute',
          bottom: '-15%',
          right: '-10%',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(52, 152, 219, 0.1) 0%, transparent 70%)',
          filter: 'blur(120px)',
          zIndex: 0
        }}
      />

      {/* Main Login Card */}
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          rotateX: mouseX,
          rotateY: mouseY,
        }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="glass-card preserve-3d"
        style={{
          width: '100%',
          maxWidth: '400px',
          position: 'relative',
          zIndex: 10,
          background: 'rgba(255, 255, 255, 0.02)',
          backdropFilter: 'blur(50px) saturate(150%)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 50px 100px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.03)',
          borderRadius: '3.5rem',
          padding: '3rem 2.5rem',
          color: 'white',
          transformStyle: 'preserve-3d'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2.5rem', transform: 'translateZ(60px)' }}>
          <div style={{ transform: 'translateZ(20px)' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', color: '#ffffff' }}>Hospital Login</h2>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>Enter your credentials to access the portal.</p>
          </div>
        </div>

        <div style={{ transform: 'translateZ(40px)' }}>
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: '#f87171',
                  padding: '1.1rem',
                  borderRadius: '1.25rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  marginBottom: '2rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  border: '1px solid rgba(239, 68, 68, 0.15)'
                }}
              >
                <AlertCircle size={18} /> {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)', opacity: 0.8 }}>
                <Mail size={18} />
              </div>
              <input
                type="email"
                placeholder="Hospital Email"
                className="premium-input-smooth"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)', opacity: 0.8 }}>
                <Lock size={18} />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="premium-input-smooth"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingRight: '3.5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '1.25rem', top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.3)',
                  cursor: 'pointer',
                  transition: 'color 0.3s ease'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <motion.a
              whileHover={{ color: 'white' }}
              href="#"
              style={{ alignSelf: 'flex-end', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 800, paddingRight: '0.5rem', textDecoration: 'none', opacity: 0.8, transition: 'all 0.3s ease' }}
            >
              Forgot Password?
            </motion.a>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02, boxShadow: '0 15px 40px rgba(26, 188, 156, 0.4)' }}
              whileTap={{ scale: 0.98 }}
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '1rem',
                marginTop: '0.5rem',
                fontSize: '1rem',
                borderRadius: '1.5rem',
                fontWeight: 900,
                background: 'linear-gradient(135deg, var(--primary) 0%, #16a085 100%)',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                letterSpacing: '-0.02em',
                boxShadow: '0 10px 25px rgba(26, 188, 156, 0.3)',
                transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              Login <ArrowRight size={20} />
            </motion.button>
          </form>
        </div>

        <div style={{ margin: '2.5rem 0', position: 'relative', textAlign: 'center', transform: 'translateZ(20px)' }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'rgba(255,255,255,0.06)', zIndex: 0 }} />
          <span style={{ position: 'relative', zIndex: 1, background: '#0e1428', borderRadius: '0.8rem', padding: '0.4rem 1.25rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', fontWeight: 800, textTransform: 'lowercase', letterSpacing: '0.12em' }}>
            or
          </span>
        </div>

        <div style={{ transform: 'translateZ(30px)' }}>
          <motion.button
            whileHover={{ y: -3, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '0.85rem',
              display: 'flex',
              gap: '0.75rem',
              fontSize: '0.95rem',
              border: '1px solid rgba(255,255,255,0.06)',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '1.5rem',
              fontWeight: 800,
              color: 'white',
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            Google
          </motion.button>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2.5rem', transform: 'translateZ(20px)' }}>
          <motion.button
            whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.08)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard')}
            style={{ 
              background: 'rgba(255,255,255,0.03)', 
              border: '1px solid rgba(255,255,255,0.08)', 
              color: 'rgba(255,255,255,0.5)', 
              fontSize: '0.8rem', 
              fontWeight: 800, 
              padding: '0.6rem 1.5rem',
              borderRadius: '1rem',
              cursor: 'pointer', 
              transition: 'all 0.3s ease',
              letterSpacing: '0.05em'
            }}
          >
            BYPASS FOR TESTING
          </motion.button>
        </div>

      </motion.div>

      <style>{`
        .premium-input-smooth {
          width: 100%;
          height: 3.25rem;
          padding-left: 3.25rem;
          border-radius: 1.25rem;
          font-size: 0.95rem;
          background: rgba(255,255,255,0.03);
          color: white;
          border: 1px solid rgba(255,255,255,0.06);
          transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          outline: none;
        }
        .premium-input-smooth:focus {
          background: rgba(255,255,255,0.08);
          border-color: rgba(26, 188, 156, 0.4);
          box-shadow: 0 0 0 4px rgba(26, 188, 156, 0.1);
          transform: translateY(-2px);
        }
        .premium-input-smooth::placeholder {
          color: rgba(255,255,255,0.25);
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
      `}</style>
    </div>
  );
};

export default Login;
