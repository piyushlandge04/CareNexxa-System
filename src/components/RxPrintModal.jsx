import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Printer,
  Share2,
  X,
} from 'lucide-react';
import { translateDosageInstruction } from '../utils/opdClinical';

const RxPrintModal = ({
  consultRecord,
  patient,
  doctor,
  clinicSettings,
  onClose,
  onGoToBilling,
  onNextPatient,
}) => {
  const [paperSize, setPaperSize] = useState(
    clinicSettings?.printPaperSize || 'A5'
  );
  const [letterheadMargin, setLetterheadMargin] = useState(false);
  const [shareNote, setShareNote] = useState('');

  useEffect(() => {
    document.body.classList.add('rx-print-open');
    return () => {
      document.body.classList.remove('rx-print-open');
    };
  }, []);

  if (!consultRecord) return null;

  const lang = consultRecord.rxLanguage || 'mr';
  const medicines = consultRecord.medicines || [];
  const labTests = consultRecord.labTests || [];
  const adviceList = consultRecord.advice || [];

  const handlePrint = () => {
    window.print();
  };

  const buildWhatsAppSummary = () => {
    const medLines = medicines
      .map((m, idx) => {
        const localInstr = translateDosageInstruction(
          m.dosage,
          m.timing,
          m.duration,
          lang
        );
        return `${idx + 1}. ${m.name} (${m.dosage} · ${m.timing} · ${m.duration})\n   ${localInstr}`;
      })
      .join('\n');

    const lines = [
      `*${clinicSettings?.clinicName || 'CareNexxa Clinic'} — Digital Prescription (Rx)*`,
      `Doctor: ${doctor?.name || 'Consulting Doctor'}`,
      `Patient: ${patient?.name || consultRecord.patientId} (${patient?.age || '--'}y/${patient?.gender?.[0] || '-'})`,
      `Date: ${consultRecord.date}`,
      consultRecord.diagnosis ? `Diagnosis: ${consultRecord.diagnosis}` : '',
      medLines ? `\n*Medicines:*\n${medLines}` : '',
      labTests.length ? `\n*Lab Tests:* ${labTests.join(', ')}` : '',
      adviceList.length ? `\n*Advice:* ${adviceList.join('; ')}` : '',
      consultRecord.followUpDate
        ? `\n*Follow-up Date:* ${consultRecord.followUpDate}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    return lines;
  };

  const handleWhatsAppShare = async () => {
    const text = buildWhatsAppSummary();
    const digits = String(patient?.mobile || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // clipboard optional
      }
    }

    const url = waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setShareNote(
      'Opened WhatsApp Rx share & copied summary. Use Print -> Save as PDF to attach PDF.'
    );
  };

  const vitalsParts = [
    consultRecord.vitals?.bp ? `BP: ${consultRecord.vitals.bp} mmHg` : null,
    consultRecord.vitals?.temp ? `Temp: ${consultRecord.vitals.temp} °F` : null,
    consultRecord.vitals?.pulse ? `Pulse: ${consultRecord.vitals.pulse} bpm` : null,
    consultRecord.vitals?.spo2 ? `SpO2: ${consultRecord.vitals.spo2}%` : null,
    consultRecord.vitals?.weight ? `Wt: ${consultRecord.vitals.weight} kg` : null,
    consultRecord.vitals?.rbs ? `RBS: ${consultRecord.vitals.rbs} mg/dL` : null,
  ].filter(Boolean);

  return (
    <div className="rx-modal-backdrop" role="dialog" aria-modal="true" aria-label="Prescription Print Preview">
      <div className="rx-modal-dialog">
        {/* Action Toolbar (Hidden in Print) */}
        <div className="rx-modal-toolbar no-print">
          <div className="rx-modal-title">
            <CheckCircle2 size={18} className="rx-text-emerald" />
            <div>
              <strong>Consultation Saved · Rx &amp; Billing Ready</strong>
              <span>Invoice pushed to Billing &amp; Payments queue</span>
            </div>
          </div>

          <div className="rx-modal-controls">
            <label className="rx-toggle-check">
              <input
                type="checkbox"
                checked={letterheadMargin}
                onChange={(e) => setLetterheadMargin(e.target.checked)}
              />
              <span>1.5&quot; Letterhead Margin</span>
            </label>

            <select
              value={paperSize}
              onChange={(e) => setPaperSize(e.target.value)}
              aria-label="Prescription paper size"
              className="bill-paper-select"
            >
              <option value="A5">A5 (148 × 210 mm)</option>
              <option value="A4">A4 (210 × 297 mm)</option>
            </select>

            <button type="button" className="portal-btn-primary" onClick={handlePrint}>
              <Printer size={15} />
              <span>Print Rx ({paperSize})</span>
            </button>

            <button
              type="button"
              className="rx-btn-whatsapp"
              onClick={handleWhatsAppShare}
            >
              <MessageCircle size={15} />
              <span>WhatsApp Rx</span>
            </button>

            <button
              type="button"
              className="portal-btn-outline"
              onClick={onClose}
              aria-label="Close print preview"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {shareNote && (
          <div className="portal-alert info no-print" style={{ margin: '0.5rem 1rem 0' }}>
            <Share2 size={15} />
            <span>{shareNote}</span>
          </div>
        )}

        {/* Printable Sheet */}
        <div className="rx-print-stage">
          <article
            className={`rx-print-sheet ${paperSize === 'A4' ? 'a4-paper' : 'a5-paper'} ${
              letterheadMargin ? 'has-letterhead-margin' : ''
            }`}
          >
            {!letterheadMargin && (
              <header className="rx-sheet-header">
                <div className="rx-sheet-clinic">
                  <img src="/logo.png" alt="Clinic logo" className="rx-sheet-logo" />
                  <div>
                    <h2>{clinicSettings?.clinicName || 'CareNexxa Clinic'}</h2>
                    <p>
                      {clinicSettings?.address || 'OPD Clinic'} · {clinicSettings?.phone || ''}
                    </p>
                  </div>
                </div>
                <div className="rx-sheet-doc">
                  <strong>{doctor?.name || 'Consulting Doctor'}</strong>
                  <span>
                    {doctor?.qualification || 'MBBS'} · {doctor?.dept || 'General Medicine'}
                  </span>
                  {doctor?.regNo && <small>Reg: {doctor.regNo}</small>}
                </div>
              </header>
            )}

            <section className="rx-patient-strip">
              <div>
                <span>Patient:</span>{' '}
                <strong>{patient?.name || consultRecord.patientId}</strong>{' '}
                <small>
                  ({patient?.age || '--'}y / {patient?.gender || '—'} · {patient?.id})
                </small>
              </div>
              <div>
                <span>Date:</span> <strong>{consultRecord.date}</strong>
                {patient?.village && (
                  <>
                    {' '}
                    · <span>Area:</span> <strong>{patient.village}</strong>
                  </>
                )}
              </div>
            </section>

            {vitalsParts.length > 0 && (
              <section className="rx-vitals-strip">
                <strong>Vitals:</strong> {vitalsParts.join('  |  ')}
              </section>
            )}

            <section className="rx-clinical-summary">
              {consultRecord.chiefComplaints && (
                <p>
                  <strong>C/O (Complaints):</strong> {consultRecord.chiefComplaints}
                </p>
              )}
              {consultRecord.examination && (
                <p>
                  <strong>O/E (Examination):</strong> {consultRecord.examination}
                </p>
              )}
              {consultRecord.diagnosis && (
                <p>
                  <strong>Diagnosis:</strong> {consultRecord.diagnosis}
                </p>
              )}
            </section>

            <section className="rx-medicines-block">
              <div className="rx-symbol-title">℞ Prescription</div>
              {medicines.length === 0 ? (
                <p className="rx-muted-note">No medicines prescribed. Follow clinical advice below.</p>
              ) : (
                <table className="rx-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Medicine &amp; Local Instructions</th>
                      <th>Dosage</th>
                      <th>Timing</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {medicines.map((med, idx) => (
                      <tr key={`${med.name}-${idx}`}>
                        <td>{idx + 1}</td>
                        <td>
                          <strong>{med.name}</strong>
                          <div className="rx-local-instr">
                            {translateDosageInstruction(
                              med.dosage,
                              med.timing,
                              med.duration,
                              lang
                            )}
                          </div>
                        </td>
                        <td>{med.dosage}</td>
                        <td>{med.timing}</td>
                        <td>{med.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            {(labTests.length > 0 || adviceList.length > 0 || consultRecord.customAdvice) && (
              <section className="rx-extras-grid">
                {labTests.length > 0 && (
                  <div>
                    <strong>Investigations / Lab Tests:</strong>
                    <p>{labTests.join(', ')}</p>
                  </div>
                )}
                {(adviceList.length > 0 || consultRecord.customAdvice) && (
                  <div>
                    <strong>Advice:</strong>
                    <p>
                      {[...adviceList, consultRecord.customAdvice]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                )}
              </section>
            )}

            <footer className="rx-sheet-footer">
              <div>
                {consultRecord.followUpDate ? (
                  <p>
                    <strong>Next Follow-up:</strong> {consultRecord.followUpDate} (
                    {consultRecord.followUpOption})
                  </p>
                ) : (
                  <p>Follow up if symptoms persist.</p>
                )}
                {consultRecord.inHouseMedicineDispensed && (
                  <small>In-house medicines dispensed at clinic.</small>
                )}
              </div>
              <div className="rx-sign-box">
                <div className="rx-sign-line" />
                <span>{doctor?.name || 'Doctor Signature'}</span>
              </div>
            </footer>
          </article>
        </div>

        {/* Footer Workflow Actions (Hidden in Print) */}
        <div className="rx-modal-foot no-print">
          <button type="button" className="portal-btn-outline" onClick={onGoToBilling}>
            <span>Open Billing &amp; Payments</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" className="portal-btn-primary" onClick={onNextPatient}>
            <span>Next Patient (F2)</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RxPrintModal;
