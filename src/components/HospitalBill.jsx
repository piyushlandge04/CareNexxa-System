import React from 'react';
import { Activity, Printer, Download } from 'lucide-react';

const HospitalBill = ({
  hospitalName = "City General Hospital",
  hospitalAddress = "402 Medical Square, Health City Avenue, West Bengal",
  hospitalPhone = "+91 33 2456 7890",
  hospitalEmail = "billing@citygen.com",
  invoiceNo = "HOSP-2026-001",
  date = "08-Apr-2026",
  patientId = "P12345",
  patientName = "Rahul Sharma",
  ageGender = "28 / Male",
  doctor = "Dr. Anita Desai",
  department = "Cardiology",
  admissionDate = "05-Apr-2026",
  dischargeDate = "08-Apr-2026",
  billItems = [
    { sr: 1, desc: "Consultation Fee", qty: 1, rate: 500, amt: 500 },
    { sr: 2, desc: "Room Charges", qty: 2, rate: 2000, amt: 4000 },
    { sr: 3, desc: "Lab Tests", qty: 1, rate: 1500, amt: 1500 },
    { sr: 4, desc: "Medicines", qty: 1, rate: 800, amt: 800 },
    { sr: 5, desc: "Nursing Charges", qty: 1, rate: 1000, amt: 1000 },
  ],
  subtotal = 7800,
  discount = 500,
  tax = 365,
  total = 7665,
  paid = 5000,
  due = 2665,
  paymentMode = "UPI",
  transactionId = "TXN98327423",
  paymentDate = "08-Apr-2026"
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bill-container" style={{
      background: '#f8fafc',
      minHeight: '100vh',
      padding: '2rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      {/* Action Bar (Hidden during print) */}
      <div className="no-print" style={{
        width: '210mm',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '1rem',
        marginBottom: '1rem'
      }}>
        <button onClick={handlePrint} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem' }}>
          <Printer size={18} /> Print Bill
        </button>
        <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: '#fff' }}>
          <Download size={18} /> Download PDF
        </button>
      </div>

      {/* A4 Paper */}
      <div className="a4-paper" style={{
        width: '210mm',
        minHeight: '297mm',
        background: '#fff',
        boxShadow: '0 0 20px rgba(0,0,0,0.1)',
        padding: '20mm',
        boxSizing: 'border-box',
        position: 'relative'
      }}>
        {/* Header Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #334155', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ background: '#1abc9c', color: '#fff', padding: '0.85rem', borderRadius: '1.25rem' }}>
              <Activity size={44} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)', letterSpacing: '-0.02em' }}>carenexxa</span>
                <span style={{ fontSize: '1rem', color: '#cbd5e1', fontWeight: 300 }}>|</span>
                <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b' }}>{hospitalName}</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', maxWidth: '350px', lineHeight: 1.5 }}>
                {hospitalAddress}<br />
                {hospitalPhone} | {hospitalEmail}
              </p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ margin: 0, color: '#1abc9c', fontSize: '2rem', fontWeight: 900 }}>INVOICE</h2>
            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#64748b' }}>
              <p style={{ margin: 0 }}><strong>Invoice No:</strong> {invoiceNo}</p>
              <p style={{ margin: '0.25rem 0 0 0' }}><strong>Date:</strong> {date}</p>
              <p style={{ margin: '0.25rem 0 0 0' }}><strong>Patient ID:</strong> {patientId}</p>
            </div>
          </div>
        </div>

        {/* Patient Details */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', marginBottom: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '1rem' }}>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <p style={{ margin: 0, fontSize: '0.9rem' }}><span style={{ color: '#64748b', fontWeight: 600 }}>Patient Name:</span> <span style={{ fontWeight: 700 }}>{patientName}</span></p>
            <p style={{ margin: 0, fontSize: '0.9rem' }}><span style={{ color: '#64748b', fontWeight: 600 }}>Age / Gender:</span> <span style={{ fontWeight: 700 }}>{ageGender}</span></p>
            <p style={{ margin: 0, fontSize: '0.9rem' }}><span style={{ color: '#64748b', fontWeight: 600 }}>Assigned Doctor:</span> <span style={{ fontWeight: 700 }}>{doctor}</span></p>
          </div>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <p style={{ margin: 0, fontSize: '0.9rem' }}><span style={{ color: '#64748b', fontWeight: 600 }}>Department:</span> <span style={{ fontWeight: 700 }}>{department}</span></p>
            <p style={{ margin: 0, fontSize: '0.9rem' }}><span style={{ color: '#64748b', fontWeight: 600 }}>Admission Date:</span> <span style={{ fontWeight: 700 }}>{admissionDate}</span></p>
            <p style={{ margin: 0, fontSize: '0.9rem' }}><span style={{ color: '#64748b', fontWeight: 600 }}>Discharge Date:</span> <span style={{ fontWeight: 700 }}>{dischargeDate}</span></p>
          </div>
        </div>

        {/* Billing Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
          <thead>
            <tr style={{ background: '#1e293b', color: '#fff' }}>
              <th style={{ padding: '0.75rem', textAlign: 'left', borderRadius: '0.5rem 0 0 0' }}>Sr No</th>
              <th style={{ padding: '0.75rem', textAlign: 'left' }}>Description</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Qty</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Rate (₹)</th>
              <th style={{ padding: '0.75rem', textAlign: 'right', borderRadius: '0 0.5rem 0 0' }}>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {billItems.map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>{item.sr}</td>
                <td style={{ padding: '0.75rem', fontSize: '0.9rem', fontWeight: 600 }}>{item.desc}</td>
                <td style={{ padding: '0.75rem', fontSize: '0.9rem', textAlign: 'right' }}>{item.qty}</td>
                <td style={{ padding: '0.75rem', fontSize: '0.9rem', textAlign: 'right' }}>{item.rate.toLocaleString()}</td>
                <td style={{ padding: '0.75rem', fontSize: '0.9rem', textAlign: 'right', fontWeight: 700 }}>{item.amt.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary & Payment Details Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4rem' }}>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: '0 0 1rem 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>Payment Details</h4>
            <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.85rem' }}>
              <p style={{ margin: 0 }}><span style={{ color: '#64748b' }}>Payment Mode:</span> <strong style={{ color: '#1abc9c' }}>{paymentMode}</strong></p>
              <p style={{ margin: 0 }}><span style={{ color: '#64748b' }}>Transaction ID:</span> {transactionId}</p>
              <p style={{ margin: 0 }}><span style={{ color: '#64748b' }}>Payment Date:</span> {paymentDate}</p>
            </div>
            <div style={{ marginTop: '2.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem', textAlign: 'center' }}>
              <div style={{ height: '50px' }}></div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>Authorized Signature</p>
            </div>
          </div>
          <div style={{ width: '250px' }}>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: '#64748b' }}>Subtotal:</span>
                <span>₹ {subtotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#ef4444' }}>
                <span>Discount:</span>
                <span>- ₹ {discount.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: '#64748b' }}>Tax (GST 5%):</span>
                <span>₹ {tax.toLocaleString()}</span>
              </div>
              <div style={{ borderTop: '2px solid #1e293b', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 900 }}>
                <span>Total:</span>
                <span>₹ {total.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#1abc9c', fontWeight: 700 }}>
                <span>Paid Amount:</span>
                <span>₹ {paid.toLocaleString()}</span>
              </div>
              <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '1rem', color: '#ef4444', fontWeight: 800 }}>
                <span>Due Amount:</span>
                <span>₹ {due.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          position: 'absolute',
          bottom: '20mm',
          left: '20mm',
          right: '20mm',
          textAlign: 'center',
          borderTop: '1px solid #e2e8f0',
          paddingTop: '1rem'
        }}>
          <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: '#64748b' }}>Thank you for choosing {hospitalName}!</p>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>This is a computer-generated invoice and does not require a physical stamp.</p>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; margin: 0 !important; padding: 0 !important; }
          .bill-container { padding: 0 !important; background: #fff !important; }
          .a4-paper { box-shadow: none !important; margin: 0 !important; border: none !important; }
        }
      `}} />
    </div>
  );
};

export default HospitalBill;
