import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Users, 
  Calendar, 
  CreditCard, 
  Settings, 
  Bell, 
  Search, 
  LayoutDashboard, 
  UserCircle, 
  LogOut,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Inbox
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  
  // Cleaned States (Empty by default)
  const [stats, setStats] = useState([
    { label: 'Total Patients', value: '--', icon: <Users size={20} />, trend: '0%', color: '#3498db' },
    { label: 'Appointments', value: '0', icon: <Calendar size={20} />, trend: '0%', color: '#1abc9c' },
    { label: 'Revenue', value: '$0.00', icon: <CreditCard size={20} />, trend: '0%', color: '#f1c40f' },
    { label: 'Pending Bills', value: '0', icon: <Activity size={20} />, trend: '0%', color: '#e74c3c' },
  ]);

  const [recentPatients, setRecentPatients] = useState([]);

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#0a0f1e', 
      display: 'flex', 
      color: 'white',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Liquid Background Blobs */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], x: [0, 50, 0], y: [0, 30, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        style={{ position: 'absolute', top: '-10%', left: '-10%', width: '800px', height: '800px', background: 'radial-gradient(circle, rgba(26, 188, 156, 0.05) 0%, transparent 70%)', filter: 'blur(120px)', zIndex: 0 }}
      />

      {/* Glass Sidebar */}
      <motion.aside 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        style={{
          width: '260px',
          background: 'rgba(255, 255, 255, 0.02)',
          backdropFilter: 'blur(30px)',
          borderRight: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '2.5rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10
        }}
      >
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem', textDecoration: 'none' }}>
          <div style={{ background: 'var(--primary)', color: 'white', padding: '0.4rem', borderRadius: '0.8rem' }}>
            <Activity size={24} />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white', letterSpacing: '-0.03em' }}>CareNexxa</span>
        </Link>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          {[
            { name: 'Overview', icon: <LayoutDashboard size={20} /> },
            { name: 'Patients', icon: <Users size={20} /> },
            { name: 'Appointments', icon: <Calendar size={20} /> },
            { name: 'Billing', icon: <CreditCard size={20} /> },
            { name: 'Analytics', icon: <TrendingUp size={20} /> },
            { name: 'Settings', icon: <Settings size={20} /> },
          ].map(item => (
            <motion.button
              key={item.name}
              whileHover={{ x: 5, background: 'rgba(255,255,255,0.05)' }}
              onClick={() => setActiveTab(item.name)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.85rem 1.25rem',
                borderRadius: '1.25rem',
                border: 'none',
                background: activeTab === item.name ? 'rgba(26, 188, 156, 0.15)' : 'none',
                color: activeTab === item.name ? 'var(--primary)' : 'rgba(255,255,255,0.6)',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <span style={{ opacity: activeTab === item.name ? 1 : 0.6 }}>{item.icon}</span>
              {item.name}
            </motion.button>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <button style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            width: '100%',
            background: 'none',
            border: 'none',
            color: 'rgba(239, 68, 68, 0.8)',
            fontWeight: 700,
            cursor: 'pointer'
          }}>
            <LogOut size={20} /> Sign Out
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '2.5rem 3.5rem', overflowY: 'auto', zIndex: 5, position: 'relative' }}>
        {/* Top Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.4rem', letterSpacing: '-0.03em' }}>Portal Overview</h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', fontWeight: 500 }}>Real-time metrics and system health monitoring.</p>
          </div>
          
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
            <div style={{ 
              background: 'rgba(255,255,255,0.03)', 
              border: '1px solid rgba(255,255,255,0.08)', 
              borderRadius: '1.25rem',
              display: 'flex', 
              alignItems: 'center', 
              padding: '0 1rem',
              width: '300px',
              height: '3rem'
            }}>
              <Search size={18} style={{ opacity: 0.4 }} />
              <input 
                type="text" 
                placeholder="Search resources..." 
                style={{ background: 'none', border: 'none', color: 'white', padding: '0 0.75rem', width: '100%', outline: 'none', fontSize: '0.9rem' }} 
              />
            </div>
            
            <motion.div whileHover={{ scale: 1.05 }} style={{ position: 'relative', cursor: 'pointer', background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.08)' }}>
              <Bell size={20} />
            </motion.div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.03)', padding: '0.4rem 1rem 0.4rem 0.4rem', borderRadius: '1.25rem', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ width: '2.2rem', height: '2.2rem', borderRadius: '0.8rem', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserCircle size={20} opacity={0.5} />
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Management</span>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -5, background: 'rgba(255,255,255,0.05)' }}
              style={{
                background: 'rgba(255,255,255,0.03)',
                padding: '1.5rem',
                borderRadius: '2rem',
                border: '1px solid rgba(255,255,255,0.06)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div style={{ color: stat.color, background: `${stat.color}15`, padding: '0.6rem', borderRadius: '1rem' }}>
                  {stat.icon}
                </div>
                <div style={{ padding: '0.3rem 0.6rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: 800 }}>
                  {stat.trend}
                </div>
              </div>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 900, marginBottom: '0.2rem' }}>{stat.value}</h3>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255,255,255,0.4)' }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Bottom Section - Tables/Charts */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
          {/* Recent Patients */}
          <section style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '2.5rem', border: '1px solid rgba(255,255,255,0.05)', minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Inpatient Admissions</h2>
            </div>
            
            {recentPatients.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}>
                <Inbox size={48} strokeWidth={1} style={{ marginBottom: '1rem' }} />
                <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>No admissions found</p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <th style={{ padding: '1rem' }}>Patient</th>
                    <th style={{ padding: '1rem' }}>ID</th>
                    <th style={{ padding: '1rem' }}>Status</th>
                    <th style={{ padding: '1rem' }}>Time</th>
                    <th style={{ padding: '1rem' }}>Room</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPatients.map((p, i) => (
                    <tr key={i} style={{ borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
                          <span style={{ fontWeight: 700 }}>{p.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{p.id}</td>
                      <td style={{ padding: '1.25rem' }}>
                        <span style={{ 
                          padding: '0.3rem 0.8rem', 
                          borderRadius: '0.8rem', 
                          fontSize: '0.75rem', 
                          fontWeight: 700,
                          background: p.status === 'Critical' ? 'rgba(231, 76, 60, 0.1)' : 'rgba(26, 188, 156, 0.1)',
                          color: p.status === 'Critical' ? '#e74c3c' : 'var(--primary)'
                        }}>
                          {p.status}
                        </span>
                      </td>
                      <td style={{ padding: '1.25rem', fontWeight: 600 }}>{p.time}</td>
                      <td style={{ padding: '1.25rem', fontWeight: 600 }}>{p.room}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {/* Quick Actions */}
          <section style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '2rem', borderRadius: '2.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
             <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2rem' }}>Quick Actions</h2>
             <div style={{ display: 'grid', gap: '1rem' }}>
                {[
                  { label: 'Register New Patient', desc: 'Add personal & medical info', icon: <UserCircle size={20} /> },
                  { label: 'Schedule Surgery', desc: 'Book OT and Staff', icon: <Clock size={20} /> },
                  { label: 'Generate Billing Plan', desc: 'Insurance & Estimates', icon: <CreditCard size={20} /> },
                ].map(action => (
                  <motion.div
                    key={action.label}
                    whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.05)' }}
                    style={{
                      padding: '1.25rem',
                      borderRadius: '1.5rem',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem'
                    }}
                  >
                    <div style={{ background: 'var(--primary)', color: 'white', padding: '0.6rem', borderRadius: '1rem' }}>{action.icon}</div>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 800 }}>{action.label}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{action.desc}</p>
                    </div>
                    <ArrowUpRight size={16} style={{ marginLeft: 'auto', opacity: 0.3 }} />
                  </motion.div>
                ))}
             </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
