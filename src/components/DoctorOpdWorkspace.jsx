import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  FileText,
  FlaskConical,
  HeartPulse,
  MessageCircle,
  Pill,
  Plus,
  Printer,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  appendAuditLog,
  computeInvoiceTotals,
  formatINRFromPaise,
  paiseToRupees,
  rupeesToPaise,
} from '../store/clinicStore';
import {
  ADVICE_CHIPS,
  ALLERGY_CHIPS,
  BLOOD_GROUPS,
  CHRONIC_CONDITION_CHIPS,
  COMMON_OPD_DIAGNOSES,
  COMMON_OPD_MEDICINES,
  COMPLAINT_CHIPS,
  COMPLAINT_DURATIONS,
  DOSAGE_OPTIONS,
  DURATION_OPTIONS,
  EXAM_OBSERVATION_CHIPS,
  FEE_PRESETS,
  FOLLOWUP_OPTIONS,
  HABIT_CHIPS,
  LAB_TEST_OPTIONS,
  RX_TEMPLATES,
  TIMING_OPTIONS,
  computeFollowUpDate,
  formatTokenNumber,
  formatWaitingTime,
  getVitalAlerts,
  translateDosageInstruction,
} from '../utils/opdClinical';

const createEmptyMedRow = () => ({
  id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: '',
  dosage: '1-0-1',
  timing: 'After Food',
  duration: '3 Days',
});

const buildInitialConsultState = (visit, doctor) => ({
  bp: visit?.vitals?.bp || '',
  temp: visit?.vitals?.temp || '',
  pulse: visit?.vitals?.pulse || '',
  spo2: visit?.vitals?.spo2 || '',
  weight: visit?.vitals?.weight || '',
  rbs: visit?.vitals?.rbs || '',
  chiefComplaints: '',
  examination: '',
  diagnosis: '',
  medicines: [createEmptyMedRow()],
  labTests: [],
  advice: [],
  customAdvice: '',
  followUpOption: 'None',
  whatsappReminder: true,
  rxLanguage: 'mr',
  feeRupees: String(paiseToRupees(doctor?.feePaise || 50000)),
  inHouseMedicineDispensed: false,
});

const parseAllergyList = (allergiesStr) => {
  if (!allergiesStr || allergiesStr === 'None known' || allergiesStr === 'None') {
    return [];
  }
  return allergiesStr
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s.toLowerCase() !== 'none' && s.toLowerCase() !== 'none known');
};

const DoctorOpdWorkspace = ({
  data,
  doctor,
  session,
  soloMode,
  activeVisitId,
  setActiveVisitId,
  persist,
  setMsg,
  onOpenRxPrint,
}) => {
  const [queueFilter, setQueueFilter] = useState('waiting');
  const [queueCollapsed, setQueueCollapsed] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [showWalkInForm, setShowWalkInForm] = useState(false);
  const [walkInForm, setWalkInForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    village: '',
    mobile: '',
    visitType: 'New',
  });

  const activeConsultVisit = useMemo(
    () => data.visits.find((v) => v.id === activeVisitId) || null,
    [data.visits, activeVisitId]
  );

  const activeConsultPatient = useMemo(
    () =>
      activeConsultVisit
        ? data.patients.find((p) => p.id === activeConsultVisit.patientId) || null
        : null,
    [data.patients, activeConsultVisit]
  );

  const [consultForm, setConsultForm] = useState(() =>
    buildInitialConsultState(activeConsultVisit, doctor)
  );
  const [complaintDuration, setComplaintDuration] = useState('2d');
  const [customAllergyInput, setCustomAllergyInput] = useState('');
  const [editingBaseline, setEditingBaseline] = useState(false);
  const [expandedPastVisitId, setExpandedPastVisitId] = useState(null);
  const [diagFocused, setDiagFocused] = useState(false);

  const formRef = useRef(null);
  const [prevVisitId, setPrevVisitId] = useState(activeVisitId);

  if (prevVisitId !== activeVisitId) {
    setPrevVisitId(activeVisitId);
    setConsultForm(buildInitialConsultState(activeConsultVisit, doctor));
    setEditingBaseline(false);
    setExpandedPastVisitId(null);
  }

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  /* Sort Queue: Emergency pinned to top, then IN_CONSULTATION, then WAITING, then COMPLETED */
  const sortedVisits = useMemo(() => {
    const rank = (v) => {
      if (v.status === 'CANCELLED') return 4;
      if (v.status === 'COMPLETED' || v.status === 'CONSULTED') return 3;
      if (v.visitType === 'Emergency') return 0;
      if (v.status === 'IN_CONSULTATION') return 1;
      return 2;
    };
    return [...data.visits].sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      return (a.tokenOrder || 0) - (b.tokenOrder || 0);
    });
  }, [data.visits]);

  const waitingVisits = useMemo(
    () =>
      sortedVisits.filter(
        (v) => v.status === 'WAITING' || v.status === 'IN_CONSULTATION'
      ),
    [sortedVisits]
  );

  const completedVisits = useMemo(
    () =>
      sortedVisits.filter(
        (v) => v.status === 'COMPLETED' || v.status === 'CONSULTED'
      ),
    [sortedVisits]
  );

  const visibleQueueVisits =
    queueFilter === 'waiting'
      ? waitingVisits
      : queueFilter === 'done'
        ? completedVisits
        : sortedVisits.filter((v) => v.status !== 'CANCELLED');

  const selectPatientVisit = (visit) => {
    if (!visit) return;
    if (visit.status === 'WAITING') {
      const updated = data.visits.map((v) =>
        v.id === visit.id ? { ...v, status: 'IN_CONSULTATION' } : v
      );
      persist(
        appendAuditLog(
          { ...data, visits: updated },
          session.email,
          'CONSULTATION_STARTED',
          `Doctor started ${visit.id}`
        )
      );
    }
    setActiveVisitId(visit.id);
  };

  const handleNextPatient = () => {
    const candidates = waitingVisits.filter((v) => v.id !== activeVisitId);
    const target = candidates[0] || waitingVisits[0];
    if (!target) {
      setMsg('No waiting patients in the Doctor Queue.');
      return;
    }
    selectPatientVisit(target);
  };

  /* Solo Mode Quick Walk-In Patient + Queue Entry */
  const handleQuickWalkIn = (e) => {
    e.preventDefault();
    const trimmedName = walkInForm.name.trim();
    if (!trimmedName) {
      setMsg('Enter patient name for walk-in entry.');
      return;
    }
    const cleanMobile = walkInForm.mobile.replace(/\D/g, '');
    if (cleanMobile && cleanMobile.length !== 10) {
      setMsg('Mobile number must be 10 digits if provided.');
      return;
    }

    const newPat = {
      id: `PAT-${1001 + data.patients.length}`,
      name: trimmedName,
      age: Number(walkInForm.age) || 30,
      gender: walkInForm.gender,
      village: walkInForm.village.trim() || 'Local',
      mobile: cleanMobile || '0000000000',
      allergies: 'None',
      chronicConditions: [],
      bloodGroup: 'Unknown',
      habits: [],
      pregnancyLactation: 'Not Applicable',
      registeredAt: new Date().toISOString().slice(0, 10),
      archived: false,
    };

    const now = new Date();
    const startStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const endDate = new Date(now.getTime() + 15 * 60000);
    const endStr = `${String(endDate.getHours()).padStart(2, '0')}:${String(
      endDate.getMinutes()
    ).padStart(2, '0')}`;
    const seqNum = data.visits.length + 1;
    const tokenNo = `#${String(seqNum).padStart(2, '0')}`;

    const newVisit = {
      id: `VIS-${2001 + data.visits.length}`,
      tokenNo,
      tokenOrder: seqNum,
      patientId: newPat.id,
      doctorId: doctor.id,
      date: now.toISOString().slice(0, 10),
      start: startStr,
      end: endStr,
      visitType: walkInForm.visitType,
      createdAt: now.toISOString(),
      status: 'IN_CONSULTATION',
      vitals: {},
    };

    const nextData = appendAuditLog(
      {
        ...data,
        patients: [newPat, ...data.patients],
        visits: [newVisit, ...data.visits],
      },
      session.email,
      'SOLO_WALKIN_ADDED',
      `Walk-in ${tokenNo} (${newPat.name}) added directly in Doctor OPD`
    );
    persist(nextData);
    setActiveVisitId(newVisit.id);
    setWalkInForm({
      name: '',
      age: '',
      gender: 'Male',
      village: '',
      mobile: '',
      visitType: 'New',
    });
    setShowWalkInForm(false);
    setMsg(`Solo Mode: Added ${newPat.name} (${tokenNo}) to consultation.`);
  };

  /* Patient Past Visits & Udhaar (Pending Due) */
  const patientPastConsults = useMemo(() => {
    if (!activeConsultPatient) return [];
    return [...data.consultations]
      .filter((c) => c.patientId === activeConsultPatient.id)
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
  }, [data.consultations, activeConsultPatient]);

  const patientPendingDuePaise = useMemo(() => {
    if (!activeConsultPatient) return 0;
    return data.invoices
      .filter((inv) => inv.patientId === activeConsultPatient.id)
      .reduce((sum, inv) => sum + computeInvoiceTotals(inv).duePaise, 0);
  }, [data.invoices, activeConsultPatient]);

  const isReturningPatient = patientPastConsults.length > 0;
  const activeAllergies = parseAllergyList(activeConsultPatient?.allergies);
  const activeChronic = (activeConsultPatient?.chronicConditions || []).filter(
    (c) => c && c !== 'None'
  );
  const isFemaleReproductiveAge =
    activeConsultPatient?.gender === 'Female' &&
    Number(activeConsultPatient?.age) >= 15 &&
    Number(activeConsultPatient?.age) <= 50;

  const hasClinicalAlerts =
    activeAllergies.length > 0 ||
    activeChronic.length > 0 ||
    (activeConsultPatient?.pregnancyLactation &&
      activeConsultPatient.pregnancyLactation !== 'Not Applicable');

  /* Update Baseline Medical Profile immediately on patient record */
  const updatePatientProfile = (patch) => {
    if (!activeConsultPatient) return;
    const updatedPatients = data.patients.map((p) =>
      p.id === activeConsultPatient.id ? { ...p, ...patch } : p
    );
    persist({ ...data, patients: updatedPatients });
  };

  const toggleAllergyChip = (chip) => {
    if (!activeConsultPatient) return;
    if (chip === 'None') {
      updatePatientProfile({ allergies: 'None' });
      return;
    }
    const current = parseAllergyList(activeConsultPatient.allergies);
    const exists = current.includes(chip);
    const next = exists ? current.filter((a) => a !== chip) : [...current, chip];
    updatePatientProfile({ allergies: next.length ? next.join(', ') : 'None' });
  };

  const handleAddCustomAllergy = () => {
    const val = customAllergyInput.trim();
    if (!val || !activeConsultPatient) return;
    const current = parseAllergyList(activeConsultPatient.allergies);
    if (!current.includes(val)) {
      updatePatientProfile({ allergies: [...current, val].join(', ') });
    }
    setCustomAllergyInput('');
  };

  const toggleChronicChip = (cond) => {
    if (!activeConsultPatient) return;
    if (cond === 'None') {
      updatePatientProfile({ chronicConditions: ['None'] });
      return;
    }
    const current = (activeConsultPatient.chronicConditions || []).filter(
      (c) => c !== 'None'
    );
    const exists = current.includes(cond);
    const next = exists ? current.filter((c) => c !== cond) : [...current, cond];
    updatePatientProfile({ chronicConditions: next });
  };

  const toggleHabitChip = (habit) => {
    if (!activeConsultPatient) return;
    const current = activeConsultPatient.habits || [];
    const exists = current.includes(habit);
    const next = exists ? current.filter((h) => h !== habit) : [...current, habit];
    updatePatientProfile({ habits: next });
  };

  /* Consultation Quick-Tap Helpers */
  const appendComplaintChip = (chip) => {
    const token = `${chip} (${complaintDuration})`;
    setConsultForm((prev) => {
      const existing = prev.chiefComplaints.trim();
      if (existing.toLowerCase().includes(chip.toLowerCase())) return prev;
      return {
        ...prev,
        chiefComplaints: existing ? `${existing}, ${token}` : token,
      };
    });
  };

  const toggleExamChip = (chip) => {
    setConsultForm((prev) => {
      const parts = prev.examination
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const exists = parts.includes(chip);
      const next = exists ? parts.filter((p) => p !== chip) : [...parts, chip];
      return { ...prev, examination: next.join(', ') };
    });
  };

  const applyRxTemplate = (templateId) => {
    const tpl = RX_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setConsultForm((prev) => ({
      ...prev,
      diagnosis: prev.diagnosis.trim() ? prev.diagnosis : tpl.diagnosis,
      advice: Array.from(new Set([...prev.advice, ...tpl.advice])),
      medicines: tpl.items.map((item) => ({
        ...item,
        id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
    }));
    setMsg(`Applied Rx template: ${tpl.name}`);
  };

  const handleRepeatPastRx = (pastConsult) => {
    const pastMeds = pastConsult.medicines || [];
    if (pastMeds.length === 0) {
      setMsg('No medicines recorded in that past visit.');
      return;
    }
    setConsultForm((prev) => ({
      ...prev,
      diagnosis: prev.diagnosis.trim()
        ? prev.diagnosis
        : pastConsult.diagnosis || '',
      medicines: pastMeds.map((m) => ({
        ...m,
        id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
    }));
    setMsg(`Copied ${pastMeds.length} medicine(s) from ${pastConsult.date} into today's Rx.`);
  };

  const updateMedicineRow = (rowId, field, value) => {
    setConsultForm((prev) => ({
      ...prev,
      medicines: prev.medicines.map((m) =>
        m.id === rowId ? { ...m, [field]: value } : m
      ),
    }));
  };

  const addMedicineRow = () => {
    setConsultForm((prev) => ({
      ...prev,
      medicines: [...prev.medicines, createEmptyMedRow()],
    }));
  };

  const removeMedicineRow = (rowId) => {
    setConsultForm((prev) => {
      const filtered = prev.medicines.filter((m) => m.id !== rowId);
      return {
        ...prev,
        medicines: filtered.length ? filtered : [createEmptyMedRow()],
      };
    });
  };

  const toggleLabTest = (test) => {
    setConsultForm((prev) => ({
      ...prev,
      labTests: prev.labTests.includes(test)
        ? prev.labTests.filter((t) => t !== test)
        : [...prev.labTests, test],
    }));
  };

  const toggleAdviceChip = (adv) => {
    setConsultForm((prev) => ({
      ...prev,
      advice: prev.advice.includes(adv)
        ? prev.advice.filter((a) => a !== adv)
        : [...prev.advice, adv],
    }));
  };

  /* Complete Consultation, Save Record, Generate Invoice, Open Print Preview */
  const handleCompleteConsultation = (e) => {
    if (e) e.preventDefault();
    if (!activeConsultVisit || !activeConsultPatient) {
      setMsg('Select a waiting patient from the Doctor Queue first.');
      return;
    }
    if (!consultForm.chiefComplaints.trim()) {
      setMsg('Enter or tap at least one Chief Complaint before completing.');
      return;
    }

    const cleanedMedicines = consultForm.medicines
      .filter((m) => m.name.trim())
      .map((m) => ({
        name: m.name.trim(),
        dosage: m.dosage,
        timing: m.timing,
        duration: m.duration,
      }));

    const followUpDate = computeFollowUpDate(consultForm.followUpOption);
    const consultRecord = {
      id: `CON-${Date.now().toString().slice(-6)}`,
      visitId: activeConsultVisit.id,
      patientId: activeConsultVisit.patientId,
      doctorId: doctor.id,
      date: activeConsultVisit.date,
      createdAt: new Date().toISOString(),
      chiefComplaints: consultForm.chiefComplaints.trim(),
      examination: consultForm.examination.trim(),
      vitals: {
        bp: consultForm.bp.trim(),
        temp: consultForm.temp.trim(),
        pulse: consultForm.pulse.trim(),
        spo2: consultForm.spo2.trim(),
        weight: consultForm.weight.trim(),
        rbs: consultForm.rbs.trim(),
      },
      diagnosis: consultForm.diagnosis.trim(),
      medicines: cleanedMedicines,
      labTests: consultForm.labTests,
      advice: consultForm.advice,
      customAdvice: consultForm.customAdvice.trim(),
      followUpOption: consultForm.followUpOption,
      followUpDate,
      whatsappReminder: consultForm.whatsappReminder,
      rxLanguage: consultForm.rxLanguage,
      inHouseMedicineDispensed: consultForm.inHouseMedicineDispensed,
      treatmentPlan: cleanedMedicines
        .map((m) => `${m.name} (${m.dosage}, ${m.timing}, ${m.duration})`)
        .join('; '),
    };

    const updatedVisits = data.visits.map((v) =>
      v.id === activeConsultVisit.id ? { ...v, status: 'COMPLETED' } : v
    );

    let nextInvoices = data.invoices;
    if (!data.invoices.some((inv) => inv.visitId === activeConsultVisit.id)) {
      const feePaise = rupeesToPaise(consultForm.feeRupees);
      const invId = `${data.settings.invoicePrefix || 'HOSP-2026-'}${String(
        data.invoices.length + 1
      ).padStart(3, '0')}`;
      nextInvoices = [
        {
          id: invId,
          visitId: activeConsultVisit.id,
          patientId: activeConsultVisit.patientId,
          doctorId: doctor.id,
          date: new Date().toISOString().slice(0, 10),
          lifecycle: 'Confirmed',
          paymentStatus: 'Unpaid',
          inHouseMedicineDispensed: consultForm.inHouseMedicineDispensed,
          items: [{ desc: 'OPD Consultation', qty: 1, unitPricePaise: feePaise }],
          discountPaise: 0,
          taxPaise: 0,
          paidPaise: 0,
        },
        ...data.invoices,
      ];
    }

    const nextData = appendAuditLog(
      {
        ...data,
        consultations: [consultRecord, ...data.consultations],
        visits: updatedVisits,
        invoices: nextInvoices,
      },
      session.email,
      'CONSULTATION_COMPLETED',
      `Completed ${activeConsultVisit.id} (${activeConsultPatient.name}) and pushed to Billing`
    );

    persist(nextData);
    setMsg(
      `Consultation completed for ${activeConsultPatient.name}. Rx ready to print & invoice pushed to Billing & Payments.`
    );
    onOpenRxPrint(consultRecord, activeConsultPatient);
  };

  /* Keyboard shortcuts: F2 -> Next Patient, Ctrl+Enter / Cmd+Enter -> Complete */
  const completeActionRef = useRef(null);
  const nextActionRef = useRef(null);

  useEffect(() => {
    nextActionRef.current = handleNextPatient;
    completeActionRef.current = handleCompleteConsultation;
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        nextActionRef.current?.();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        completeActionRef.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const vitalAlerts = getVitalAlerts(consultForm);
  const filteredDiagnoses = useMemo(() => {
    const q = consultForm.diagnosis.trim().toLowerCase();
    if (!q) return COMMON_OPD_DIAGNOSES.slice(0, 6);
    return COMMON_OPD_DIAGNOSES.filter((d) => d.toLowerCase().includes(q)).slice(0, 6);
  }, [consultForm.diagnosis]);

  return (
    <div className={`opd-workspace-grid ${queueCollapsed ? 'queue-collapsed' : ''}`}>
      {/* COLUMN 1: DOCTOR QUEUE */}
      <aside className="opd-col opd-col-queue" aria-label="Doctor Queue">
        <div className="opd-col-head">
          <div className="opd-queue-title">
            <Users size={16} />
            <h2>Doctor Queue</h2>
            <span className="opd-count-pill">{waitingVisits.length}</span>
          </div>
          <div className="opd-queue-head-actions">
            {soloMode && (
              <button
                type="button"
                className={`opd-chip-btn ${showWalkInForm ? 'active' : ''}`}
                onClick={() => setShowWalkInForm((s) => !s)}
                title="Quick-add walk-in patient in Solo Mode"
              >
                <UserPlus size={13} />
                <span>Walk-in</span>
              </button>
            )}
            <button
              type="button"
              className="opd-collapse-btn"
              onClick={() => setQueueCollapsed((c) => !c)}
              title={queueCollapsed ? 'Expand Queue' : 'Collapse Queue'}
              aria-label={queueCollapsed ? 'Expand Queue' : 'Collapse Queue'}
            >
              {queueCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
            </button>
          </div>
        </div>

        <div className="opd-queue-top-actions">
          <button
            type="button"
            className="portal-btn-primary opd-next-btn"
            onClick={handleNextPatient}
          >
            <span>Next Patient (F2)</span>
          </button>
          <div className="opd-filter-pills">
            <button
              type="button"
              className={queueFilter === 'waiting' ? 'active' : ''}
              onClick={() => setQueueFilter('waiting')}
            >
              Wait ({waitingVisits.length})
            </button>
            <button
              type="button"
              className={queueFilter === 'done' ? 'active' : ''}
              onClick={() => setQueueFilter('done')}
            >
              Done ({completedVisits.length})
            </button>
            <button
              type="button"
              className={queueFilter === 'all' ? 'active' : ''}
              onClick={() => setQueueFilter('all')}
            >
              All
            </button>
          </div>
        </div>

        {/* Solo Mode Quick Walk-in Form */}
        {soloMode && showWalkInForm && (
          <form onSubmit={handleQuickWalkIn} className="opd-walkin-box">
            <div className="opd-walkin-head">
              <strong>Quick Walk-in (Solo Mode)</strong>
            </div>
            <input
              type="text"
              placeholder="Patient Full Name *"
              value={walkInForm.name}
              onChange={(e) => setWalkInForm((p) => ({ ...p, name: e.target.value }))}
            />
            <div className="opd-walkin-row">
              <input
                type="number"
                min="0"
                max="120"
                placeholder="Age"
                value={walkInForm.age}
                onChange={(e) => setWalkInForm((p) => ({ ...p, age: e.target.value }))}
              />
              <select
                value={walkInForm.gender}
                onChange={(e) => setWalkInForm((p) => ({ ...p, gender: e.target.value }))}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <select
                value={walkInForm.visitType}
                onChange={(e) => setWalkInForm((p) => ({ ...p, visitType: e.target.value }))}
              >
                <option value="New">New</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
            <div className="opd-walkin-row-2">
              <input
                type="text"
                placeholder="Village / Area"
                value={walkInForm.village}
                onChange={(e) => setWalkInForm((p) => ({ ...p, village: e.target.value }))}
              />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Mobile (opt)"
                value={walkInForm.mobile}
                onChange={(e) =>
                  setWalkInForm((p) => ({
                    ...p,
                    mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
              />
            </div>
            <button type="submit" className="portal-btn-primary opd-walkin-submit">
              <Plus size={14} />
              <span>Add &amp; Consult Now</span>
            </button>
          </form>
        )}

        <div className="opd-col-scroll opd-queue-list">
          {visibleQueueVisits.length === 0 ? (
            <div className="opd-empty-box">
              <p>No patients in this queue view.</p>
              {soloMode && (
                <button
                  type="button"
                  className="portal-btn-outline"
                  onClick={() => setShowWalkInForm(true)}
                >
                  <UserPlus size={14} />
                  <span>Add Walk-in Patient</span>
                </button>
              )}
            </div>
          ) : (
            visibleQueueVisits.map((v, idx) => {
              const pat = data.patients.find((p) => p.id === v.patientId);
              const isEmergency = v.visitType === 'Emergency';
              const isSelected = v.id === activeVisitId;
              const badgeType = v.visitType || 'New';
              const sexShort = pat?.gender ? pat.gender[0] : '-';

              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => selectPatientVisit(v)}
                  className={`opd-queue-card ${isSelected ? 'selected' : ''} ${
                    isEmergency ? 'emergency' : ''
                  } ${v.status === 'COMPLETED' ? 'done' : ''}`}
                >
                  <div className="opd-q-top">
                    <span className="opd-q-token">
                      {formatTokenNumber(v.tokenNo, idx + 1)}
                    </span>
                    <span className={`opd-visit-badge ${badgeType.toLowerCase().replace('-', '')}`}>
                      {badgeType}
                    </span>
                    <span className="opd-q-wait">
                      <Clock size={11} />
                      {formatWaitingTime(v, nowMs)}
                    </span>
                  </div>
                  <strong className="opd-q-name">{pat?.name || v.patientId}</strong>
                  <div className="opd-q-meta">
                    <span>
                      {pat?.age || '--'}y / {sexShort}
                    </span>
                    <span>· {pat?.village || 'Local'}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* COLUMN 2: PATIENT SNAPSHOT & MEDICAL HISTORY */}
      <section className="opd-col opd-col-history" aria-label="Patient Snapshot and Medical History">
        {!activeConsultPatient || !activeConsultVisit ? (
          <div className="opd-empty-state">
            <Stethoscope size={28} />
            <strong>No Active Patient Selected</strong>
            <p>
              Click a patient in the Doctor Queue, press <code>F2</code> for Next Patient
              {soloMode ? ', or click Walk-in to add a patient.' : '.'}
            </p>
          </div>
        ) : (
          <>
            <div className="opd-patient-banner">
              <div className="opd-patient-head">
                <div>
                  <div className="opd-patient-name-row">
                    <h2>{activeConsultPatient.name}</h2>
                    <span className="opd-id-chip">{activeConsultPatient.id}</span>
                  </div>
                  <p className="opd-patient-sub">
                    {activeConsultPatient.age} yrs · {activeConsultPatient.gender} ·{' '}
                    {activeConsultPatient.village || 'Local'} ·{' '}
                    {activeConsultPatient.mobile && activeConsultPatient.mobile !== '0000000000'
                      ? `+91 ${activeConsultPatient.mobile}`
                      : 'No mobile'}
                  </p>
                </div>
                <div className="opd-status-badges">
                  {isReturningPatient ? (
                    <span className="opd-status-pill returning">
                      RETURNING PATIENT ({patientPastConsults.length} Past{' '}
                      {patientPastConsults.length === 1 ? 'Visit' : 'Visits'})
                    </span>
                  ) : (
                    <span className="opd-status-pill new">NEW PATIENT</span>
                  )}
                  {patientPendingDuePaise > 0 && (
                    <span className="opd-udhaar-badge">
                      Pending Due (Udhaar): {formatINRFromPaise(patientPendingDuePaise)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="opd-col-scroll opd-history-body">
              {/* RETURNING PATIENT: RED CLINICAL ALERTS BANNER */}
              {isReturningPatient && hasClinicalAlerts && (
                <div className="opd-clinical-alert-banner" role="alert">
                  <ShieldAlert size={17} />
                  <div>
                    <strong>Clinical Alerts</strong>
                    <div className="opd-alert-tags">
                      {activeAllergies.length > 0 && (
                        <span>Allergies: {activeAllergies.join(', ')}</span>
                      )}
                      {activeChronic.length > 0 && (
                        <span>Chronic: {activeChronic.join(', ')}</span>
                      )}
                      {activeConsultPatient.pregnancyLactation &&
                        activeConsultPatient.pregnancyLactation !== 'Not Applicable' && (
                          <span>{activeConsultPatient.pregnancyLactation}</span>
                        )}
                    </div>
                  </div>
                </div>
              )}

              {/* NEW PATIENT OR EDIT PROFILE: BASELINE MEDICAL PROFILE */}
              {(!isReturningPatient || editingBaseline) && (
                <div className="opd-baseline-card">
                  <div className="opd-baseline-head">
                    <div>
                      <h3>Baseline Medical Profile</h3>
                      <span>10-second permanent history saved on patient record</span>
                    </div>
                    {isReturningPatient && (
                      <button
                        type="button"
                        className="opd-link-btn"
                        onClick={() => setEditingBaseline(false)}
                      >
                        Done
                      </button>
                    )}
                  </div>

                  {/* Drug Allergies */}
                  <div className="opd-profile-group">
                    <label>Drug Allergies (highlighted in red on future visits)</label>
                    <div className="opd-chip-wrap">
                      {ALLERGY_CHIPS.map((chip) => {
                        const isNone = chip === 'None' && activeAllergies.length === 0;
                        const isSelected =
                          chip !== 'None' && activeAllergies.includes(chip);
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => toggleAllergyChip(chip)}
                            className={`opd-chip ${isSelected ? 'danger-active' : ''} ${
                              isNone ? 'active' : ''
                            }`}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                    <div className="opd-inline-add">
                      <input
                        type="text"
                        placeholder="Other allergy (e.g. Aspirin)..."
                        value={customAllergyInput}
                        onChange={(e) => setCustomAllergyInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomAllergy();
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="portal-btn-outline"
                        onClick={handleAddCustomAllergy}
                      >
                        Add
                      </button>
                    </div>
                    {activeAllergies.length > 0 && (
                      <div className="opd-red-allergy-readout">
                        <AlertTriangle size={13} />
                        <span>Recorded: {activeAllergies.join(', ')}</span>
                      </div>
                    )}
                  </div>

                  {/* Chronic Conditions */}
                  <div className="opd-profile-group">
                    <label>Chronic Conditions</label>
                    <div className="opd-chip-wrap">
                      {CHRONIC_CONDITION_CHIPS.map((cond) => {
                        const selected = (
                          activeConsultPatient.chronicConditions || []
                        ).includes(cond);
                        return (
                          <button
                            key={cond}
                            type="button"
                            onClick={() => toggleChronicChip(cond)}
                            className={`opd-chip ${selected ? 'active' : ''}`}
                          >
                            {cond}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Additional Context */}
                  <div className="opd-profile-row">
                    <div className="opd-profile-group">
                      <label htmlFor="opd-blood-group">Blood Group</label>
                      <select
                        id="opd-blood-group"
                        value={activeConsultPatient.bloodGroup || 'Unknown'}
                        onChange={(e) =>
                          updatePatientProfile({ bloodGroup: e.target.value })
                        }
                      >
                        {BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>

                    {isFemaleReproductiveAge && (
                      <div className="opd-profile-group">
                        <label htmlFor="opd-preg-toggle">Pregnancy / Lactation</label>
                        <select
                          id="opd-preg-toggle"
                          value={
                            activeConsultPatient.pregnancyLactation || 'Not Applicable'
                          }
                          onChange={(e) =>
                            updatePatientProfile({
                              pregnancyLactation: e.target.value,
                            })
                          }
                        >
                          <option value="Not Applicable">Not Applicable</option>
                          <option value="Pregnant">Pregnant</option>
                          <option value="Lactating">Lactating</option>
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Habits */}
                  <div className="opd-profile-group">
                    <label>Habits</label>
                    <div className="opd-chip-wrap">
                      {HABIT_CHIPS.map((h) => {
                        const selected = (activeConsultPatient.habits || []).includes(h);
                        return (
                          <button
                            key={h}
                            type="button"
                            onClick={() => toggleHabitChip(h)}
                            className={`opd-chip ${selected ? 'active' : ''}`}
                          >
                            {h}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* RETURNING PATIENT: SUMMARY + PAST VISITS TIMELINE */}
              {isReturningPatient && (
                <div className="opd-timeline-section">
                  <div className="opd-timeline-head">
                    <div className="opd-timeline-title">
                      <h3>Past Visits Timeline</h3>
                      <span>
                        Blood Group: <strong>{activeConsultPatient.bloodGroup || 'Unknown'}</strong>
                        {(activeConsultPatient.habits || []).length > 0 &&
                          ` · Habits: ${activeConsultPatient.habits.join(', ')}`}
                      </span>
                    </div>
                    {!editingBaseline && (
                      <button
                        type="button"
                        className="opd-link-btn"
                        onClick={() => setEditingBaseline(true)}
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  <div className="opd-timeline-list">
                    {patientPastConsults.map((past, idx) => {
                      const isOpen =
                        expandedPastVisitId === null ? idx === 0 : expandedPastVisitId === past.id;
                      const pastMeds = past.medicines || [];
                      return (
                        <div key={past.id} className="opd-past-card">
                          <div className="opd-past-head">
                            <button
                              type="button"
                              className="opd-past-toggle"
                              onClick={() =>
                                setExpandedPastVisitId(isOpen ? '' : past.id)
                              }
                            >
                              {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                              <div>
                                <strong>
                                  {past.date} · {past.diagnosis || 'General OPD Visit'}
                                </strong>
                                <span>{past.chiefComplaints}</span>
                              </div>
                            </button>

                            <div className="opd-past-actions">
                              {pastMeds.length > 0 && (
                                <button
                                  type="button"
                                  className="opd-repeat-rx-btn"
                                  onClick={() => handleRepeatPastRx(past)}
                                  title="Copy these medicines into today's prescription"
                                >
                                  <Copy size={12} />
                                  <span>Repeat Rx</span>
                                </button>
                              )}
                              <button
                                type="button"
                                className="opd-icon-mini-btn"
                                onClick={() => onOpenRxPrint(past, activeConsultPatient)}
                                title="View / Print past Rx"
                                aria-label="View or print past prescription"
                              >
                                <Printer size={13} />
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="opd-past-body">
                              <div className="opd-past-vitals">
                                {past.vitals?.bp && <span>BP: {past.vitals.bp}</span>}
                                {past.vitals?.temp && <span>Temp: {past.vitals.temp}°F</span>}
                                {past.vitals?.pulse && <span>Pulse: {past.vitals.pulse}</span>}
                                {past.vitals?.spo2 && <span>SpO2: {past.vitals.spo2}%</span>}
                                {past.vitals?.weight && <span>Wt: {past.vitals.weight}kg</span>}
                                {past.vitals?.rbs && <span>RBS: {past.vitals.rbs}</span>}
                              </div>
                              {past.examination && (
                                <p className="opd-past-note">
                                  <strong>Exam:</strong> {past.examination}
                                </p>
                              )}
                              {pastMeds.length > 0 ? (
                                <ul className="opd-past-meds">
                                  {pastMeds.map((m, mIdx) => (
                                    <li key={`${past.id}-m-${mIdx}`}>
                                      <strong>{m.name}</strong> — {m.dosage}, {m.timing},{' '}
                                      {m.duration}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                past.treatmentPlan && (
                                  <p className="opd-past-note">{past.treatmentPlan}</p>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {/* COLUMN 3: ACTIVE CONSULTATION & SMART RX BUILDER */}
      <form
        ref={formRef}
        onSubmit={handleCompleteConsultation}
        className="opd-col opd-col-consult"
        aria-label="Active Consultation and Smart Rx Builder"
      >
        {/* Vitals Bar */}
        <div className="opd-vitals-bar">
          <div className="opd-section-label">
            <HeartPulse size={14} />
            <span>Vitals</span>
          </div>
          <div className="opd-vitals-grid">
            <div className={`opd-vital-cell ${vitalAlerts.bp ? 'abnormal' : ''}`}>
              <label htmlFor="v-bp">BP (mmHg)</label>
              <input
                id="v-bp"
                type="text"
                placeholder="120/80"
                value={consultForm.bp}
                onChange={(e) => setConsultForm((p) => ({ ...p, bp: e.target.value }))}
              />
            </div>
            <div className={`opd-vital-cell ${vitalAlerts.temp ? 'abnormal' : ''}`}>
              <label htmlFor="v-temp">Temp (°F)</label>
              <input
                id="v-temp"
                type="text"
                placeholder="98.6"
                value={consultForm.temp}
                onChange={(e) => setConsultForm((p) => ({ ...p, temp: e.target.value }))}
              />
            </div>
            <div className={`opd-vital-cell ${vitalAlerts.pulse ? 'abnormal' : ''}`}>
              <label htmlFor="v-pulse">Pulse (bpm)</label>
              <input
                id="v-pulse"
                type="text"
                placeholder="78"
                value={consultForm.pulse}
                onChange={(e) => setConsultForm((p) => ({ ...p, pulse: e.target.value }))}
              />
            </div>
            <div className={`opd-vital-cell ${vitalAlerts.spo2 ? 'abnormal' : ''}`}>
              <label htmlFor="v-spo2">SpO2 (%)</label>
              <input
                id="v-spo2"
                type="text"
                placeholder="98"
                value={consultForm.spo2}
                onChange={(e) => setConsultForm((p) => ({ ...p, spo2: e.target.value }))}
              />
            </div>
            <div className="opd-vital-cell">
              <label htmlFor="v-wt">Weight (kg)</label>
              <input
                id="v-wt"
                type="text"
                placeholder="62"
                value={consultForm.weight}
                onChange={(e) => setConsultForm((p) => ({ ...p, weight: e.target.value }))}
              />
            </div>
            <div className={`opd-vital-cell ${vitalAlerts.rbs ? 'abnormal' : ''}`}>
              <label htmlFor="v-rbs">RBS (mg/dL)</label>
              <input
                id="v-rbs"
                type="text"
                placeholder="110"
                value={consultForm.rbs}
                onChange={(e) => setConsultForm((p) => ({ ...p, rbs: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {/* Scrollable Clinical Body */}
        <div className="opd-col-scroll opd-consult-body">
          {/* Chief Complaints */}
          <div className="opd-block">
            <div className="opd-block-head">
              <label htmlFor="opd-complaints">Chief Complaints *</label>
              <div className="opd-duration-bar" role="group" aria-label="Complaint duration">
                <span>Dur:</span>
                {COMPLAINT_DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`opd-dur-pill ${complaintDuration === d ? 'active' : ''}`}
                    onClick={() => setComplaintDuration(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="opd-chip-wrap">
              {COMPLAINT_CHIPS.map((c) => {
                const isUsed = consultForm.chiefComplaints
                  .toLowerCase()
                  .includes(c.toLowerCase());
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => appendComplaintChip(c)}
                    className={`opd-chip ${isUsed ? 'active' : ''}`}
                  >
                    + {c}
                  </button>
                );
              })}
            </div>
            <input
              id="opd-complaints"
              type="text"
              className="opd-input"
              placeholder="Tap chips above or type complaints (e.g. Fever (2d), Cough)..."
              value={consultForm.chiefComplaints}
              onChange={(e) =>
                setConsultForm((p) => ({ ...p, chiefComplaints: e.target.value }))
              }
            />
          </div>

          {/* Examination & Diagnosis */}
          <div className="opd-two-split">
            <div className="opd-block">
              <label htmlFor="opd-exam">Clinical Examination</label>
              <div className="opd-chip-wrap">
                {EXAM_OBSERVATION_CHIPS.map((obs) => {
                  const active = consultForm.examination.includes(obs);
                  return (
                    <button
                      key={obs}
                      type="button"
                      onClick={() => toggleExamChip(obs)}
                      className={`opd-chip ${active ? 'active' : ''}`}
                    >
                      {obs}
                    </button>
                  );
                })}
              </div>
              <input
                id="opd-exam"
                type="text"
                className="opd-input"
                placeholder="Clinical findings..."
                value={consultForm.examination}
                onChange={(e) =>
                  setConsultForm((p) => ({ ...p, examination: e.target.value }))
                }
              />
            </div>

            <div className="opd-block opd-diag-wrap">
              <label htmlFor="opd-diagnosis">Diagnosis</label>
              <input
                id="opd-diagnosis"
                type="text"
                className="opd-input"
                list="opd-diagnosis-list"
                placeholder="Type or pick OPD diagnosis..."
                value={consultForm.diagnosis}
                onFocus={() => setDiagFocused(true)}
                onBlur={() => setTimeout(() => setDiagFocused(false), 160)}
                onChange={(e) =>
                  setConsultForm((p) => ({ ...p, diagnosis: e.target.value }))
                }
              />
              <datalist id="opd-diagnosis-list">
                {COMMON_OPD_DIAGNOSES.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
              {diagFocused && filteredDiagnoses.length > 0 && (
                <div className="opd-diag-suggest">
                  {filteredDiagnoses.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setConsultForm((p) => ({ ...p, diagnosis: d }));
                        setDiagFocused(false);
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Smart Prescription (Rx) Builder */}
          <div className="opd-rx-box">
            <div className="opd-rx-head">
              <div className="opd-section-label">
                <Pill size={15} />
                <span>Smart Rx Builder</span>
              </div>
              <div className="opd-rx-tools">
                <select
                  aria-label="Apply 1-Click Rx Template"
                  className="opd-mini-select"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) applyRxTemplate(e.target.value);
                  }}
                >
                  <option value="">1-Click Rx Templates...</option>
                  {RX_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>

                <div className="opd-lang-toggle" role="group" aria-label="Patient instruction language">
                  <button
                    type="button"
                    className={consultForm.rxLanguage === 'mr' ? 'active' : ''}
                    onClick={() => setConsultForm((p) => ({ ...p, rxLanguage: 'mr' }))}
                  >
                    मराठी
                  </button>
                  <button
                    type="button"
                    className={consultForm.rxLanguage === 'hi' ? 'active' : ''}
                    onClick={() => setConsultForm((p) => ({ ...p, rxLanguage: 'hi' }))}
                  >
                    हिंदी
                  </button>
                </div>
              </div>
            </div>

            <div className="opd-tpl-pills">
              {RX_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="opd-tpl-btn"
                  onClick={() => applyRxTemplate(tpl.id)}
                >
                  <Sparkles size={11} />
                  <span>{tpl.name}</span>
                </button>
              ))}
            </div>

            <datalist id="opd-medicine-list">
              {COMMON_OPD_MEDICINES.map((med) => (
                <option key={med} value={med} />
              ))}
            </datalist>

            <div className="opd-med-rows">
              {consultForm.medicines.map((row, idx) => (
                <div key={row.id} className="opd-med-item">
                  <div className="opd-med-row">
                    <span className="opd-med-idx">{idx + 1}.</span>
                    <input
                      type="text"
                      list="opd-medicine-list"
                      placeholder="Search / type medicine (e.g. Tab. Paracetamol 650mg)"
                      value={row.name}
                      onChange={(e) =>
                        updateMedicineRow(row.id, 'name', e.target.value)
                      }
                      className="opd-med-name"
                    />
                    <select
                      aria-label="Dosage"
                      value={row.dosage}
                      onChange={(e) =>
                        updateMedicineRow(row.id, 'dosage', e.target.value)
                      }
                    >
                      {DOSAGE_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Timing"
                      value={row.timing}
                      onChange={(e) =>
                        updateMedicineRow(row.id, 'timing', e.target.value)
                      }
                    >
                      {TIMING_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Duration"
                      value={row.duration}
                      onChange={(e) =>
                        updateMedicineRow(row.id, 'duration', e.target.value)
                      }
                    >
                      {DURATION_OPTIONS.map((dur) => (
                        <option key={dur} value={dur}>
                          {dur}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="opd-remove-med"
                      onClick={() => removeMedicineRow(row.id)}
                      aria-label="Remove medicine row"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="opd-med-translation">
                    <span>
                      {translateDosageInstruction(
                        row.dosage,
                        row.timing,
                        row.duration,
                        consultForm.rxLanguage
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="opd-add-med-btn"
              onClick={addMedicineRow}
            >
              <Plus size={14} />
              <span>Add Medicine</span>
            </button>
          </div>

          {/* Lab Tests, Advice & Follow-Up */}
          <div className="opd-two-split">
            <div className="opd-block">
              <div className="opd-section-label">
                <FlaskConical size={14} />
                <span>Lab Tests</span>
              </div>
              <div className="opd-lab-grid">
                {LAB_TEST_OPTIONS.map((test) => (
                  <label key={test} className="opd-lab-check">
                    <input
                      type="checkbox"
                      checked={consultForm.labTests.includes(test)}
                      onChange={() => toggleLabTest(test)}
                    />
                    <span>{test}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="opd-block">
              <div className="opd-section-label">
                <FileText size={14} />
                <span>Advice &amp; Follow-up</span>
              </div>
              <div className="opd-chip-wrap">
                {ADVICE_CHIPS.map((adv) => (
                  <button
                    key={adv}
                    type="button"
                    className={`opd-chip ${
                      consultForm.advice.includes(adv) ? 'active' : ''
                    }`}
                    onClick={() => toggleAdviceChip(adv)}
                  >
                    {adv}
                  </button>
                ))}
              </div>
              <div className="opd-followup-row">
                <select
                  aria-label="Follow-up duration"
                  value={consultForm.followUpOption}
                  onChange={(e) =>
                    setConsultForm((p) => ({
                      ...p,
                      followUpOption: e.target.value,
                    }))
                  }
                >
                  {FOLLOWUP_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      Follow-up: {opt}
                    </option>
                  ))}
                </select>
                <label className="opd-wa-toggle">
                  <input
                    type="checkbox"
                    checked={consultForm.whatsappReminder}
                    onChange={(e) =>
                      setConsultForm((p) => ({
                        ...p,
                        whatsappReminder: e.target.checked,
                      }))
                    }
                  />
                  <MessageCircle size={13} />
                  <span>Send WhatsApp Reminder</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Consultation Fee & Completion Bar */}
        <div className="opd-completion-bar">
          <div className="opd-fee-group">
            <label htmlFor="opd-fee-input">OPD Fee (₹)</label>
            <input
              id="opd-fee-input"
              type="number"
              min="0"
              value={consultForm.feeRupees}
              onChange={(e) =>
                setConsultForm((p) => ({ ...p, feeRupees: e.target.value }))
              }
            />
            <div className="opd-fee-presets">
              {FEE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className={`opd-fee-pill ${
                    consultForm.feeRupees === preset.value ? 'active' : ''
                  }`}
                  onClick={() =>
                    setConsultForm((p) => ({ ...p, feeRupees: preset.value }))
                  }
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="opd-submit-group">
            <label className="opd-dispense-check">
              <input
                type="checkbox"
                checked={consultForm.inHouseMedicineDispensed}
                onChange={(e) =>
                  setConsultForm((p) => ({
                    ...p,
                    inHouseMedicineDispensed: e.target.checked,
                  }))
                }
              />
              <span>In-House Medicine Dispensed</span>
            </label>

            <button
              type="submit"
              className="portal-btn-primary opd-complete-cta"
              disabled={!activeConsultVisit}
            >
              <CheckCircle2 size={16} />
              <span>Complete, Print Rx &amp; Send to Billing (Ctrl+Enter)</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default DoctorOpdWorkspace;
