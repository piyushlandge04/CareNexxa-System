import React from 'react';
import { motion as Motion } from 'framer-motion';
import {
  Check,
  CheckSquare,
  UserCheck,
} from 'lucide-react';

const EASE = [0.16, 1, 0.3, 1];

const TIERS = [
  {
    id: 'trial',
    name: 'Free Trial',
    price: '₹0',
    period: '/ 3 months',
    subNote: 'Full access for 90 days',
    featured: false,
    icon: UserCheck,
    features: [
      'Unified Clinic Workflow',
      '1 Clinic Workspace',
      'Patient Data & Records',
      '3 Months Free Trial',
    ],
    cta: 'Start Free Trial',
  },
  {
    id: 'essential',
    name: 'Essential',
    price: '₹999',
    period: '/ month',
    subNote: '(billed monthly)',
    badge: 'Popular',
    featured: true,
    icon: CheckSquare,
    features: [
      'Everything in Free Trial',
      'Front Desk & Doctor OPD Flow',
      'Clinic Revenue Analysis',
      'Expense & Net Surplus Tracking',
      'Clinic Performance Dashboard',
    ],
    cta: 'Get Essential',
  },
];

export default function SubscriptionCards({ className = '', onSelect }) {
  return (
    <section className={`pricing-cards ${className}`} aria-label="Subscription plans">
      <div className="pricing-grid">
        {TIERS.map((tier, idx) => (
          <Motion.div
            key={tier.id}
            className={`price-card${tier.featured ? ' featured' : ''}`}
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.14 }}
            transition={{ duration: 0.52, delay: idx * 0.08, ease: EASE }}
            whileHover={{ y: tier.featured ? -14 : -6 }}
          >
            {tier.featured && (
              <>
                <span className="price-popular-pill">Popular</span>
                <span className="price-popular-ribbon" aria-hidden="true">
                  Popular
                </span>
              </>
            )}

            <div className="price-top">
              <h3 className="price-name">{tier.name}</h3>
              <span className="price-icon" aria-hidden="true">
                <tier.icon size={17} strokeWidth={1.9} />
              </span>
            </div>

            <div className="price-divider" />

            <ul className="price-features">
              {tier.features.map((feature) => (
                <li key={feature}>
                  <Check size={14} strokeWidth={2.5} className="price-check-icon" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className={`price-cta${tier.featured ? ' featured' : ''}`}
              onClick={() => onSelect?.(tier.id)}
              aria-label={tier.cta}
            >
              <span>{tier.cta}</span>
            </button>

            <div className="price-bottom-price">
              <div className="price-amount">
                <strong>{tier.price}</strong>
                {tier.period && <span>{tier.period}</span>}
              </div>
              <span className="price-subnote">{tier.subNote}</span>
            </div>
          </Motion.div>
        ))}
      </div>
    </section>
  );
}
