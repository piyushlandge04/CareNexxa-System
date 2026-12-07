import React, { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import {
  computeInvoiceTotals,
  formatINRFromPaise,
  getSession,
  loadTenantData,
} from '../store/clinicStore';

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
  patientName: '[ Patient Name ]',
  ageGender: '-- / --',
  doctor: '[ Doctor Name ]',
  department: 'General Medicine',
  items: [
    { sr: 1, desc: 'Consultation Fee', qty: 1, rateRupees: 500, amtRupees: 500 },
    { sr: 2, desc: 'Dressing & Consumables', qty: 2, rateRupees: 125, amtRupees: 250 },
  ],
  total: 750,
  paid: 750,
  due: 0,
  status: 'Paid',
  paymentMode: 'UPI / Front Desk',
  paymentDate: '08 Apr 2026',
};

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const HospitalBill = ({ isWorkspaceBill = false }) => {
  const [searchParams] = useSearchParams();
  const session = isWorkspaceBill ? getSession() : null;
  const tenantData = isWorkspaceBill && session ? loadTenantData(session) : null;

  const [paperSize, setPaperSize] = useState(
    tenantData?.settings?.printPaperSize || 'A5'
  );

  if (isWorkspaceBill && !session) {
    return <Navigate to="/login" replace />;
  }

  let viewHospital = SAMPLE_HOSPITAL;
  let viewInvoice = SAMPLE_INVOICE;

  if (isWorkspaceBill && tenantData) {
    const reqId = searchParams.get('invoiceId');
    const inv =
      tenantData.invoices.find((i) => i.id === reqId) || tenantData.invoices[0];
    viewHospital = {
      name: tenantData.settings.clinicName || session.hospitalName || '[ Your Hospital Name ]',
      address: tenantData.settings.address || SAMPLE_HOSPITAL.address,
      phone: tenantData.settings.phone || SAMPLE_HOSPITAL.phone,
      email: tenantData.settings.email || SAMPLE_HOSPITAL.email,
    };

    if (inv) {
      const pat = tenantData.patients.find((p) => p.id === inv.patientId);
      const doc = tenantData.doctors.find((d) => d.id === inv.doctorId);
      const totals = computeInvoiceTotals(inv);
      const lastTxn = tenantData.payments.find((p) => p.invoiceId === inv.id);

      viewInvoice = {
        invoiceNo: inv.id,
        date: inv.date,
        patientId: inv.patientId,
        patientName: pat?.name || inv.patientId,
        ageGender: pat ? `${pat.age} / ${pat.gender}` : '—',
        doctor: doc?.name || 'Attending Doctor',
        department: doc?.dept || 'OPD',
        items: (inv.items || []).map((it, idx) => ({
          sr: idx + 1,
          desc: it.desc,
          qty: it.qty,
          rateRupees: Number(it.unitPricePaise || 0) / 100,
          amtRupees: (Number(it.qty || 0) * Number(it.unitPricePaise || 0)) / 100,
        })),
        total: totals.finalPaise / 100,
        paid: totals.paidPaise / 100,
        due: totals.duePaise / 100,
        status: inv.paymentStatus,
        paymentMode: lastTxn?.method || 'Front Desk',
        paymentDate: lastTxn?.date || inv.date,
        formattedTotal: formatINRFromPaise(totals.finalPaise),
        formattedPaid: formatINRFromPaise(totals.paidPaise),
        formattedDue: formatINRFromPaise(totals.duePaise),
      };
    }
  }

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

        <div className="hospital-row-actions">
          <select
            value={paperSize}
            onChange={(e) => setPaperSize(e.target.value)}
            aria-label="Paper size"
            className="bill-paper-select"
          >
            <option value="A5">A5 (148 × 210 mm)</option>
            <option value="A4">A4 (210 × 297 mm)</option>
          </select>
          <button type="button" onClick={handlePrint} className="bill-print-btn">
            <Printer size={17} />
            <span>Print / Save PDF ({paperSize})</span>
          </button>
        </div>
      </div>

      <div className="bill-scroll-wrap">
        <article className={`print-content ${paperSize === 'A4' ? 'a4-paper' : 'a5-paper'}`}>
          <header className="bill-header">
            <div className="bill-hospital-block">
              <img src="/logo.png" alt="CareNexxa logo" className="bill-logo-img" />
              <div>
                <span className="bill-brand-eyebrow">CareNexxa Billing</span>
                <div className="bill-hospital-name">{viewHospital.name}</div>
                <p className="bill-hospital-meta">
                  {viewHospital.address}
                  <br />
                  {viewHospital.phone} · {viewHospital.email}
                </p>
              </div>
            </div>

            <div className="bill-meta-right">
              <h2>INVOICE</h2>
              <p><strong>Invoice No:</strong> {viewInvoice.invoiceNo}</p>
              <p><strong>Date:</strong> {viewInvoice.date}</p>
              <p><strong>Patient ID:</strong> {viewInvoice.patientId}</p>
            </div>
          </header>

          <section className="bill-patient-grid">
            <div>
              <p><span>Patient Name:</span> <strong>{viewInvoice.patientName}</strong></p>
              <p><span>Age / Gender:</span> <strong>{viewInvoice.ageGender}</strong></p>
            </div>
            <div>
              <p><span>Assigned Doctor:</span> <strong>{viewInvoice.doctor}</strong></p>
              <p><span>Department:</span> <strong>{viewInvoice.department}</strong></p>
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
              {viewInvoice.items.map((item) => (
                <tr key={item.sr}>
                  <td>{item.sr}</td>
                  <td className="desc">{item.desc}</td>
                  <td className="num">{item.qty}</td>
                  <td className="num">{Number(item.rateRupees).toLocaleString('en-IN')}</td>
                  <td className="num strong">{Number(item.amtRupees).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <section className="bill-summary-grid">
            <div className="bill-payment-box">
              <h4>Payment Status</h4>
              <p><span>Status:</span> <strong>{viewInvoice.status}</strong></p>
              <p><span>Payment Mode:</span> <strong>{viewInvoice.paymentMode}</strong></p>
              <p><span>Payment Date:</span> <strong>{viewInvoice.paymentDate}</strong></p>
            </div>

            <div className="bill-totals-box">
              <div className="bill-total-row grand">
                <span>Total</span>
                <span>{viewInvoice.formattedTotal || formatINR(viewInvoice.total)}</span>
              </div>
              <div className="bill-total-row paid">
                <span>Paid Amount</span>
                <span>{viewInvoice.formattedPaid || formatINR(viewInvoice.paid)}</span>
              </div>
              <div className="bill-total-row due">
                <span>Balance Due</span>
                <span>{viewInvoice.formattedDue || formatINR(viewInvoice.due)}</span>
              </div>
            </div>
          </section>

          <footer className="bill-footer">
            <p>Thank you for choosing {viewHospital.name}.</p>
            <small>Computer-generated INR invoice · CareNexxa Outpatient Billing</small>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default HospitalBill;
