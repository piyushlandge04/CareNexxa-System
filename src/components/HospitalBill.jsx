import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Activity, ArrowLeft, Printer } from 'lucide-react';

const SAMPLE_HOSPITAL = {
  name: '[ Your Hospital Name ]',
  address: '402 Medical Square, Pune, Maharashtra',
  phone: '+91 87 67 87 8004',
  email: 'billing@carenexxa.com',
};

const SAMPLE_INVOICE = {
  invoiceNo: 'HOSP-2026-001',
  date: '08 Apr 2026',
  patientId: 'PAT-1001',
  patientName: 'Rahul Sharma',
  ageGender: '28 / Male',
  doctor: 'Dr. Anita Desai',
  department: 'General Medicine',
  items: [
    { sr: 1, desc: 'Consultation Fee', qty: 1, rate: 500, amt: 500 },
    { sr: 2, desc: 'Dressing & Consumables', qty: 2, rate: 125, amt: 250 },
  ],
  total: 750,
  paid: 750,
  due: 0,
  status: 'Paid',
  paymentMode: 'UPI / Front Desk',
  paymentDate: '08 Apr 2026',
};

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const SESSION_KEY = 'carenexxa_hospital_session';

const getSessionHospital = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const HospitalBill = ({ isWorkspaceBill = false }) => {
  const session = isWorkspaceBill ? getSessionHospital() : null;

  if (isWorkspaceBill && !session) {
    return <Navigate to="/login" replace />;
  }

  const hospitalName =
    isWorkspaceBill && session?.hospitalName?.trim()
      ? session.hospitalName.trim()
      : SAMPLE_HOSPITAL.name;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bill-shell">
      <div className="bill-action-bar no-print">
        <Link to={isWorkspaceBill ? '/hospital' : '/'} className="bill-back-btn">
          <ArrowLeft size={16} />
          <span>{isWorkspaceBill ? 'Back to Workspace' : 'Back to Home'}</span>
        </Link>

        <button type="button" onClick={handlePrint} className="bill-print-btn">
          <Printer size={17} />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      <div className="bill-scroll-wrap">
        <article className="a4-paper print-content">
          <header className="bill-header">
            <div className="bill-hospital-block">
              <div className="bill-logo-box">
                <Activity size={28} strokeWidth={2.25} />
              </div>
              <div>
                <div className="bill-brand-row">
                  <span className="bill-brand-name">CareNexxa</span>
                  <span className="bill-divider">|</span>
                  <span className="bill-hospital-name">{hospitalName}</span>
                </div>
                <p className="bill-hospital-meta">
                  {SAMPLE_HOSPITAL.address}
                  <br />
                  {SAMPLE_HOSPITAL.phone} · {SAMPLE_HOSPITAL.email}
                </p>
              </div>
            </div>

            <div className="bill-meta-right">
              <h2>INVOICE</h2>
              <p><strong>Invoice No:</strong> {SAMPLE_INVOICE.invoiceNo}</p>
              <p><strong>Date:</strong> {SAMPLE_INVOICE.date}</p>
              <p><strong>Patient ID:</strong> {SAMPLE_INVOICE.patientId}</p>
            </div>
          </header>

          <section className="bill-patient-grid">
            <div>
              <p><span>Patient Name:</span> <strong>{SAMPLE_INVOICE.patientName}</strong></p>
              <p><span>Age / Gender:</span> <strong>{SAMPLE_INVOICE.ageGender}</strong></p>
            </div>
            <div>
              <p><span>Assigned Doctor:</span> <strong>{SAMPLE_INVOICE.doctor}</strong></p>
              <p><span>Department:</span> <strong>{SAMPLE_INVOICE.department}</strong></p>
            </div>
          </section>

          <table className="bill-table">
            <thead>
              <tr>
                <th>Sr</th>
                <th>Description</th>
                <th className="num">Qty</th>
                <th className="num">Rate (₹)</th>
                <th className="num">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_INVOICE.items.map((item) => (
                <tr key={item.sr}>
                  <td>{item.sr}</td>
                  <td className="desc">{item.desc}</td>
                  <td className="num">{item.qty}</td>
                  <td className="num">{Number(item.rate).toLocaleString('en-IN')}</td>
                  <td className="num strong">{Number(item.amt).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <section className="bill-summary-grid">
            <div className="bill-payment-box">
              <h4>Payment Status</h4>
              <p><span>Status:</span> <strong>{SAMPLE_INVOICE.status}</strong></p>
              <p><span>Payment Mode:</span> <strong>{SAMPLE_INVOICE.paymentMode}</strong></p>
              <p><span>Payment Date:</span> <strong>{SAMPLE_INVOICE.paymentDate}</strong></p>
            </div>

            <div className="bill-totals-box">
              <div className="bill-total-row grand">
                <span>Total</span>
                <span>{formatINR(SAMPLE_INVOICE.total)}</span>
              </div>
              <div className="bill-total-row paid">
                <span>Paid Amount</span>
                <span>{formatINR(SAMPLE_INVOICE.paid)}</span>
              </div>
              <div className="bill-total-row due">
                <span>Balance Due</span>
                <span>{formatINR(SAMPLE_INVOICE.due)}</span>
              </div>
            </div>
          </section>

          <footer className="bill-footer">
            <p>Thank you for choosing {SAMPLE_HOSPITAL.name}.</p>
            <small>Computer-generated INR invoice · CareNexxa Outpatient Billing</small>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default HospitalBill;
