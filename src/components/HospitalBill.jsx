import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Activity, ArrowLeft, Printer } from 'lucide-react';
import { findInvoiceById, formatINR, formatISTDate, loadDemoState } from '../utils/demoStore';

const SAMPLE_INVOICE = {
  invoiceNo: 'HOSP-2026-001',
  date: '08 Apr 2026',
  patientId: 'PAT-1001',
  patientName: 'Demo Patient A',
  ageGender: '28 / Male',
  doctor: 'Demo Doctor A',
  department: 'General Medicine',
  items: [
    { sr: 1, desc: 'Consultation Fee', qty: 1, rate: 500, amt: 500 },
    { sr: 2, desc: 'Dressing & Consumables', qty: 2, rate: 125, amt: 250 },
  ],
  total: 750,
  paid: 750,
  due: 0,
  status: 'Paid',
  paymentMode: 'Cash / Front Desk',
  paymentDate: '08 Apr 2026',
};

const HospitalBill = () => {
  const [searchParams] = useSearchParams();
  const invoiceIdParam = searchParams.get('invoiceId');
  const workspace = loadDemoState();

  const matchedInvoice = invoiceIdParam ? findInvoiceById(invoiceIdParam) : null;

  if (invoiceIdParam && !matchedInvoice) {
    return (
      <div className="auth-shell">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <h1 className="auth-title">Invoice Not Found</h1>
          <p className="auth-subtitle">
            No invoice matched ID <strong>{invoiceIdParam}</strong> in this demo session.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/dashboard" className="auth-submit-btn">
              <ArrowLeft size={16} />
              <span>Return to Dashboard Billing</span>
            </Link>
            <Link to="/bill" className="auth-back-link" style={{ justifyContent: 'center' }}>
              View Sample Invoice
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const invoice = matchedInvoice
    ? {
        invoiceNo: matchedInvoice.invoiceNo,
        date: formatISTDate(matchedInvoice.issuedAt),
        patientId: matchedInvoice.patientId,
        patientName: matchedInvoice.patientName,
        ageGender: matchedInvoice.ageGender,
        doctor: matchedInvoice.doctor,
        department: matchedInvoice.department,
        items: matchedInvoice.items,
        total: matchedInvoice.total,
        paid: matchedInvoice.paid,
        due: matchedInvoice.due,
        status: matchedInvoice.status,
        paymentMode: matchedInvoice.paymentMode,
        paymentDate: matchedInvoice.paymentDate ? formatISTDate(matchedInvoice.paymentDate) : 'Pending',
      }
    : SAMPLE_INVOICE;

  const hospital = workspace.hospital;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bill-shell">
      <div className="bill-action-bar no-print">
        <Link to={matchedInvoice ? '/dashboard' : '/'} className="bill-back-btn">
          <ArrowLeft size={16} />
          <span>{matchedInvoice ? 'Back to Dashboard' : 'Back to Home'}</span>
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
                  <span className="bill-hospital-name">{hospital.name}</span>
                </div>
                <p className="bill-hospital-meta">
                  {hospital.address}
                  <br />
                  {hospital.phone} · {hospital.email}
                </p>
              </div>
            </div>

            <div className="bill-meta-right">
              <h2>INVOICE</h2>
              <p><strong>Invoice No:</strong> {invoice.invoiceNo}</p>
              <p><strong>Date:</strong> {invoice.date}</p>
              <p><strong>Patient ID:</strong> {invoice.patientId}</p>
            </div>
          </header>

          <section className="bill-patient-grid">
            <div>
              <p><span>Patient Name:</span> <strong>{invoice.patientName}</strong></p>
              <p><span>Age / Gender:</span> <strong>{invoice.ageGender}</strong></p>
            </div>
            <div>
              <p><span>Assigned Doctor:</span> <strong>{invoice.doctor}</strong></p>
              <p><span>Department:</span> <strong>{invoice.department}</strong></p>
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
              {invoice.items.map((item) => (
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
              <p><span>Status:</span> <strong>{invoice.status}</strong></p>
              <p><span>Payment Mode:</span> <strong>{invoice.paymentMode}</strong></p>
              <p><span>Payment Date:</span> <strong>{invoice.paymentDate}</strong></p>
            </div>

            <div className="bill-totals-box">
              <div className="bill-total-row grand">
                <span>Total</span>
                <span>{formatINR(invoice.total)}</span>
              </div>
              <div className="bill-total-row paid">
                <span>Paid Amount</span>
                <span>{formatINR(invoice.paid)}</span>
              </div>
              <div className="bill-total-row due">
                <span>Balance Due</span>
                <span>{formatINR(invoice.due)}</span>
              </div>
            </div>
          </section>

          <footer className="bill-footer">
            <p>Thank you for choosing {hospital.name}.</p>
            <small>Computer-generated INR invoice · Demo / Outpatient Front Desk</small>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default HospitalBill;
