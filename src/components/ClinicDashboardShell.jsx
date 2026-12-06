import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  CreditCard,
  LogOut,
  Menu,
  Printer,
  Search,
  X,
} from 'lucide-react';

const SESSION_KEY = 'carenexxa_hospital_session';

const ClinicDashboardShell = ({
  roleLabel,
  hospitalName,
  email,
  planName = 'Pro',
  navItems,
  activeNav,
  onSelectNav,
  greeting,
  subtitle,
  searchValue,
  onSearchChange,
  primaryAction,
  children,
}) => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = () => {
    sessionStorage.removeItem(SESSION_KEY);
    navigate('/login', { replace: true });
  };

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const weekdayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
  });

  const handleNavClick = (id) => {
    onSelectNav(id);
    setMobileOpen(false);
  };

  return (
    <div className="clinic-dash-shell">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="clinic-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Fixed Sidebar */}
      <aside className={`clinic-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="clinic-sidebar-top">
          <Link to="/hospital" className="clinic-brand">
            <img src="/logo.png" alt="CareNexxa logo" className="clinic-brand-logo" />
            <div>
              <strong>CareNexxa</strong>
              <span>{roleLabel}</span>
            </div>
          </Link>
          <button
            type="button"
            className="clinic-sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="clinic-nav-list" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`clinic-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span className="clinic-nav-left">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined ? (
                  <span className="clinic-nav-badge">{item.badge}</span>
                ) : (
                  isActive && <ChevronRight size={15} />
                )}
              </button>
            );
          })}

          <div className="clinic-nav-divider" />

          <Link to="/hospital/bill" className="clinic-nav-item">
            <span className="clinic-nav-left">
              <Printer size={17} />
              <span>A4 Print Bill</span>
            </span>
          </Link>

          <Link to="/hospital" className="clinic-nav-item">
            <span className="clinic-nav-left">
              <ArrowLeft size={17} />
              <span>Workspace Home</span>
            </span>
          </Link>
        </nav>

        <div className="clinic-sidebar-footer">
          <div className="clinic-plan-box">
            <div className="clinic-plan-icon">
              <CreditCard size={16} />
            </div>
            <div>
              <strong>{planName} Plan</strong>
              <span>Hospital workspace active</span>
            </div>
            <Link to="/hospital" className="clinic-plan-link">
              Manage Plan
            </Link>
          </div>

          <div className="clinic-user-card">
            <div className="clinic-user-avatar">
              {(hospitalName || 'C').slice(0, 2).toUpperCase()}
            </div>
            <div className="clinic-user-meta">
              <strong>{hospitalName}</strong>
              <span>{email}</span>
            </div>
            <button
              type="button"
              className="clinic-signout-icon"
              onClick={handleSignOut}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <div className="clinic-main-wrap">
        <header className="clinic-topbar">
          <div className="clinic-topbar-left">
            <button
              type="button"
              className="clinic-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1>{greeting}</h1>
              <p>{subtitle}</p>
            </div>
          </div>

          <div className="clinic-topbar-right">
            {onSearchChange && (
              <div className="clinic-search-input">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search patients, IDs, doctors..."
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  aria-label="Search dashboard records"
                />
              </div>
            )}

            <div className="clinic-date-chip">
              <Calendar size={15} />
              <div>
                <strong>{todayLabel}</strong>
                <span>{weekdayLabel}</span>
              </div>
            </div>

            {primaryAction && (
              <button
                type="button"
                className="clinic-primary-cta"
                onClick={primaryAction.onClick}
              >
                {primaryAction.icon}
                <span>{primaryAction.label}</span>
              </button>
            )}
          </div>
        </header>

        <main className="clinic-content">{children}</main>
      </div>
    </div>
  );
};

export default ClinicDashboardShell;
