import React, { useEffect, useMemo } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Stethoscope } from 'lucide-react';
import { formatINRFromPaise } from '../store/clinicStore';

const CONFETTI_PIECES = [
  { id: 'c1', x: -34, y: -26, rot: -28, color: '#ef4444', delay: 0.14 },
  { id: 'c2', x: -16, y: -38, rot: 22, color: '#f59e0b', delay: 0.18 },
  { id: 'c3', x: 18, y: -36, rot: -18, color: '#14b8a6', delay: 0.16 },
  { id: 'c4', x: 36, y: -22, rot: 34, color: '#8b5cf6', delay: 0.2 },
  { id: 'c5', x: -42, y: -6, rot: 45, color: '#3b82f6', delay: 0.22 },
  { id: 'c6', x: 40, y: -4, rot: -40, color: '#ec4899', delay: 0.24 },
];

const formatTicketDateTime = (isoString) => {
  const dt = isoString ? new Date(isoString) : new Date();
  const datePart = dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = dt.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${datePart} • ${timePart}`;
};

const buildBarcodePattern = (seedText) => {
  const safe = String(seedText || '0120034399434');
  const bars = [];
  let cursor = 0;
  for (let i = 0; i < 42; i += 1) {
    const code = safe.charCodeAt(i % safe.length);
    const width = ((code + i * 7) % 3) + 1;
    const gap = ((code + i * 3) % 2) + 1.5;
    bars.push({ x: cursor, w: width });
    cursor += width + gap;
  }
  const digits = Array.from({ length: 14 }, (_, idx) =>
    String((safe.charCodeAt(idx % safe.length) + idx * 3) % 10)
  ).join('');
  return {
    bars,
    viewWidth: Math.max(180, Math.ceil(cursor)),
    codeLabel: `${digits[0]}   ${digits.slice(1, 8)}   ${digits.slice(8, 14)}`,
  };
};

const SubscriptionConfirmModal = ({ receipt, onClose, onLaunchWorkspace }) => {
  useEffect(() => {
    if (!receipt) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [receipt, onClose]);

  const barcode = useMemo(
    () => buildBarcodePattern(`${receipt?.id || ''}${receipt?.paidAt || ''}`),
    [receipt?.id, receipt?.paidAt]
  );

  return (
    <AnimatePresence>
      {receipt && (
        <Motion.div
          className="sub-ticket-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sub-confirm-title"
        >
          <div className="sub-ticket-stage" onClick={(e) => e.stopPropagation()}>
            <Motion.div
              className="sub-ticket-card"
              initial={{ opacity: 0, y: 42, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              {/* Party Popper & Confetti Burst */}
              <div className="sub-ticket-celebrate" aria-hidden="true">
                {CONFETTI_PIECES.map((piece) => (
                  <Motion.span
                    key={piece.id}
                    className="sub-ticket-confetti"
                    style={{ background: piece.color }}
                    initial={{ opacity: 0, x: 0, y: 8, scale: 0.2, rotate: 0 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      x: piece.x,
                      y: piece.y,
                      scale: [0.3, 1.05, 1, 0.85],
                      rotate: piece.rot,
                    }}
                    transition={{
                      duration: 1.4,
                      delay: piece.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />
                ))}

                <Motion.div
                  className="sub-ticket-popper"
                  initial={{ scale: 0.4, rotate: -25 }}
                  animate={{ scale: [0.4, 1.15, 1], rotate: [-25, 6, 0] }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <svg width="46" height="46" viewBox="0 0 48 48" fill="none">
                    <path
                      d="M10 38L18 14L34 30L10 38Z"
                      fill="url(#popperGold)"
                      stroke="#7C2D12"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <path d="M14.5 24.5L23.5 33.5" stroke="#9333EA" strokeWidth="3" strokeLinecap="round" />
                    <path d="M16.5 18.5L29.5 31.5" stroke="#A855F7" strokeWidth="2.4" strokeLinecap="round" />
                    <path
                      d="M27 11C28.5 8 32 8 33 11C34 14 37.5 14 39 11"
                      stroke="#E11D48"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M21 10C19 7 15 8 15 11"
                      stroke="#8B5CF6"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx="36" cy="19" r="2" fill="#14B8A6" />
                    <circle cx="29" cy="6" r="1.8" fill="#F59E0B" />
                    <defs>
                      <linearGradient id="popperGold" x1="10" y1="38" x2="31" y2="17" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#F59E0B" />
                        <stop offset="1" stopColor="#FDE047" />
                      </linearGradient>
                    </defs>
                  </svg>
                </Motion.div>
              </div>

              <Motion.div
                className="sub-ticket-head"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.28 }}
              >
                <h2 id="sub-confirm-title">Thank you!</h2>
                <p>
                  Your subscription has been activated
                  <br />
                  successfully
                </p>
              </Motion.div>

              {/* Ticket Perforation Cutout */}
              <div className="sub-ticket-perforation" aria-hidden="true">
                <span className="sub-ticket-notch left" />
                <span className="sub-ticket-dashed" />
                <span className="sub-ticket-notch right" />
              </div>

              {/* Payment Metadata */}
              <Motion.div
                className="sub-ticket-body"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <div className="sub-ticket-row">
                  <div>
                    <span className="sub-ticket-label">RECEIPT ID</span>
                    <strong className="sub-ticket-value">{receipt.id}</strong>
                  </div>
                  <div className="sub-ticket-right">
                    <span className="sub-ticket-label">Amount</span>
                    <strong className="sub-ticket-value">
                      {formatINRFromPaise(receipt.amountPaise)}
                    </strong>
                  </div>
                </div>

                <div className="sub-ticket-datetime">
                  <span className="sub-ticket-label">DATE &amp; TIME</span>
                  <strong className="sub-ticket-value">
                    {formatTicketDateTime(receipt.paidAt)}
                  </strong>
                </div>

                <div className="sub-ticket-account-pill">
                  <span className="sub-ticket-card-circles" aria-hidden="true">
                    <span className="circle-left" />
                    <span className="circle-right" />
                  </span>
                  <div className="sub-ticket-account-meta">
                    <strong>{receipt.accountName}</strong>
                    <span>
                      •••• {receipt.maskedRef} · Active until {receipt.renewalDate}
                    </span>
                  </div>
                </div>
              </Motion.div>

              {/* Lower Tear-Off Barcode */}
              <div className="sub-ticket-tear" aria-hidden="true">
                <span className="sub-ticket-dashed" />
              </div>

              <Motion.div
                className="sub-ticket-barcode-wrap"
                initial={{ opacity: 0, scaleX: 0.92 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.26, duration: 0.32 }}
              >
                <svg
                  className="sub-ticket-barcode"
                  viewBox={`0 0 ${barcode.viewWidth} 44`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {barcode.bars.map((bar, idx) => (
                    <rect
                      key={`${bar.x}-${idx}`}
                      x={bar.x}
                      y={0}
                      width={bar.w}
                      height={44}
                      fill="#111827"
                    />
                  ))}
                </svg>
                <span className="sub-ticket-barcode-num">{barcode.codeLabel}</span>
              </Motion.div>

              <div className="sub-ticket-scallops" aria-hidden="true" />
            </Motion.div>

            {/* Quick Actions Outside Ticket Card */}
            <Motion.div
              className="sub-ticket-actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32, duration: 0.25 }}
            >
              <button
                type="button"
                className="portal-btn-primary"
                onClick={() => {
                  onClose();
                  onLaunchWorkspace();
                }}
              >
                <Stethoscope size={15} />
                <span>Launch Clinic Workspace</span>
              </button>
              <button type="button" className="portal-btn-outline" onClick={onClose}>
                Done
              </button>
            </Motion.div>
          </div>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default SubscriptionConfirmModal;
