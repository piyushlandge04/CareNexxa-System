/**
 * CareNexxa Doctor OPD Clinical Presets, Vital Alerts & Local-Language Rx Translation
 */

export const ALLERGY_CHIPS = ['None', 'Penicillin', 'Sulfa', 'NSAIDs'];

export const CHRONIC_CONDITION_CHIPS = [
  'Hypertension',
  'Diabetes',
  'Asthma',
  'Thyroid',
  'Heart Disease',
  'None',
];

export const BLOOD_GROUPS = [
  'Unknown',
  'A+',
  'A-',
  'B+',
  'B-',
  'O+',
  'O-',
  'AB+',
  'AB-',
];

export const HABIT_CHIPS = ['Tobacco', 'Alcohol', 'Smoking'];

export const COMPLAINT_CHIPS = [
  'Fever',
  'Cough',
  'Cold',
  'Body Ache',
  'Acidity',
  'Weakness',
  'Loose Motion',
  'Headache',
  'BP Check',
];

export const COMPLAINT_DURATIONS = ['1d', '2d', '3d', '1w'];

export const EXAM_OBSERVATION_CHIPS = [
  'Throat Congested',
  'Chest Clear',
  'Wheeze',
  'Abdomen Soft',
];

export const COMMON_OPD_DIAGNOSES = [
  'Acute Viral Fever',
  'Upper Respiratory Tract Infection (URTI)',
  'Acute Pharyngitis / Tonsillitis',
  'Acute Gastroenteritis',
  'Acid Peptic Disease / Gastritis',
  'Essential Hypertension',
  'Type 2 Diabetes Mellitus',
  'Acute Bronchitis / LRTI',
  'Urinary Tract Infection (UTI)',
  'Dengue Suspect',
  'Malaria Suspect',
  'Allergic Rhinitis',
  'Migraine / Tension Headache',
  'Musculoskeletal Pain / Myalgia',
];

export const COMMON_OPD_MEDICINES = [
  'Tab. Paracetamol 650mg',
  'Tab. Paracetamol 500mg',
  'Cap. Pantoprazole 40mg',
  'Tab. Pantoprazole + Domperidone',
  'Tab. Azithromycin 500mg',
  'Tab. Amoxicillin + Clavulanic Acid 625mg',
  'Tab. Cefixime 200mg',
  'Tab. Cetirizine 10mg',
  'Tab. Montelukast + Levocetirizine',
  'Syp. Ambroxol + Terbutaline (100ml)',
  'Syp. Paracetamol 250mg/5ml',
  'Syp. Cetirizine + Ambroxol',
  'Tab. Ondansetron 4mg',
  'ORS Electral Sachet',
  'Tab. Loperamide 2mg',
  'Tab. Diclofenac + Paracetamol',
  'Tab. Aceclofenac + Paracetamol',
  'Tab. Amlodipine 5mg',
  'Tab. Telmisartan 40mg',
  'Tab. Metformin 500mg',
  'Tab. Glimepiride 1mg + Metformin 500mg',
  'Tab. Multivitamin + B-Complex',
];

export const DOSAGE_OPTIONS = ['1-0-1', '1-0-0', '0-0-1', '0-1-0', '1-1-1', 'SOS'];

export const TIMING_OPTIONS = ['After Food', 'Before Food', 'Empty Stomach', 'With Water'];

export const DURATION_OPTIONS = ['3 Days', '5 Days', '7 Days', '10 Days', '15 Days', '1 Month'];

export const LAB_TEST_OPTIONS = [
  'CBC',
  'Dengue NS1',
  'Malaria',
  'Blood Sugar',
  'Urine Routine',
  'ECG',
];

export const ADVICE_CHIPS = [
  'Drink warm water',
  'Light diet',
  'Complete rest',
  'Avoid oily/spicy food',
];

export const FOLLOWUP_OPTIONS = ['None', '3 Days', '5 Days', '7 Days', '1 Month'];

export const FEE_PRESETS = [
  { label: '₹0 Follow-up', value: '0' },
  { label: '₹200', value: '200' },
  { label: '₹300', value: '300' },
  { label: '₹500', value: '500' },
];

export const RX_TEMPLATES = [
  {
    id: 'viral-fever-adult',
    name: 'Viral Fever Adult',
    diagnosis: 'Acute Viral Fever',
    advice: ['Drink warm water', 'Complete rest'],
    items: [
      {
        name: 'Tab. Paracetamol 650mg',
        dosage: '1-0-1',
        timing: 'After Food',
        duration: '3 Days',
      },
      {
        name: 'Cap. Pantoprazole 40mg',
        dosage: '1-0-0',
        timing: 'Before Food',
        duration: '5 Days',
      },
      {
        name: 'Tab. Cetirizine 10mg',
        dosage: '0-0-1',
        timing: 'After Food',
        duration: '3 Days',
      },
    ],
  },
  {
    id: 'acute-gastritis',
    name: 'Acute Gastritis',
    diagnosis: 'Acid Peptic Disease / Gastritis',
    advice: ['Light diet', 'Avoid oily/spicy food'],
    items: [
      {
        name: 'Tab. Pantoprazole + Domperidone',
        dosage: '1-0-0',
        timing: 'Before Food',
        duration: '7 Days',
      },
      {
        name: 'Tab. Ondansetron 4mg',
        dosage: 'SOS',
        timing: 'After Food',
        duration: '3 Days',
      },
    ],
  },
  {
    id: 'pediatric-cough',
    name: 'Pediatric Cough',
    diagnosis: 'Upper Respiratory Tract Infection (URTI)',
    advice: ['Drink warm water', 'Complete rest'],
    items: [
      {
        name: 'Syp. Cetirizine + Ambroxol',
        dosage: '1-0-1',
        timing: 'After Food',
        duration: '5 Days',
      },
      {
        name: 'Syp. Paracetamol 250mg/5ml',
        dosage: 'SOS',
        timing: 'After Food',
        duration: '3 Days',
      },
    ],
  },
  {
    id: 'htn-followup',
    name: 'HTN Follow-up',
    diagnosis: 'Essential Hypertension',
    advice: ['Light diet', 'Avoid oily/spicy food'],
    items: [
      {
        name: 'Tab. Telmisartan 40mg',
        dosage: '1-0-0',
        timing: 'After Food',
        duration: '1 Month',
      },
      {
        name: 'Tab. Amlodipine 5mg',
        dosage: '0-0-1',
        timing: 'After Food',
        duration: '1 Month',
      },
    ],
  },
];

const DOSAGE_MR = {
  '1-0-1': 'सकाळी १, रात्री १',
  '1-0-0': 'फक्त सकाळी १',
  '0-0-1': 'फक्त रात्री १',
  '0-1-0': 'फक्त दुपारी १',
  '1-1-1': 'सकाळी १, दुपारी १, रात्री १',
  SOS: 'गरज पडल्यास (तात्काळ)',
};

const TIMING_MR = {
  'After Food': 'जेवणानंतर',
  'Before Food': 'जेवणापूर्वी',
  'Empty Stomach': 'उपाशीपोटी',
  'With Water': 'पाण्यासोबत',
};

const DURATION_MR = {
  '3 Days': '३ दिवस',
  '5 Days': '५ दिवस',
  '7 Days': '७ दिवस',
  '10 Days': '१० दिवस',
  '15 Days': '१५ दिवस',
  '1 Month': '१ महिना',
};

const DOSAGE_HI = {
  '1-0-1': 'सुबह १, रात १',
  '1-0-0': 'सिर्फ सुबह १',
  '0-0-1': 'सिर्फ रात १',
  '0-1-0': 'सिर्फ दोपहर १',
  '1-1-1': 'सुबह १, दोपहर १, रात १',
  SOS: 'ज़रूरत पड़ने पर',
};

const TIMING_HI = {
  'After Food': 'खाने के बाद',
  'Before Food': 'खाने से पहले',
  'Empty Stomach': 'खाली पेट',
  'With Water': 'पानी के साथ',
};

const DURATION_HI = {
  '3 Days': '३ दिन',
  '5 Days': '५ दिन',
  '7 Days': '७ दिन',
  '10 Days': '१० दिन',
  '15 Days': '१५ दिन',
  '1 Month': '१ माह',
};

export const translateDosageInstruction = (
  dosage,
  timing,
  duration = '',
  lang = 'mr'
) => {
  if (lang === 'hi') {
    const d = DOSAGE_HI[dosage] || dosage;
    const t = TIMING_HI[timing] || timing;
    const dur = DURATION_HI[duration] || duration;
    return dur ? `${d} - ${t} (${dur})` : `${d} - ${t}`;
  }
  const d = DOSAGE_MR[dosage] || dosage;
  const t = TIMING_MR[timing] || timing;
  const dur = DURATION_MR[duration] || duration;
  return dur ? `${d} - ${t} (${dur})` : `${d} - ${t}`;
};

export const getVitalAlerts = (vitals = {}) => {
  const alerts = {
    bp: false,
    temp: false,
    pulse: false,
    spo2: false,
    rbs: false,
  };

  if (vitals.bp) {
    const match = String(vitals.bp).match(/(\d+)\s*\/\s*(\d+)/);
    if (match) {
      const sys = Number(match[1]);
      const dia = Number(match[2]);
      if (sys > 140 || dia > 90 || sys < 90 || dia < 60) alerts.bp = true;
    }
  }

  const tempVal = Number(vitals.temp);
  if (!Number.isNaN(tempVal) && vitals.temp !== '' && tempVal > 99.5) {
    alerts.temp = true;
  }

  const pulseVal = Number(vitals.pulse);
  if (!Number.isNaN(pulseVal) && vitals.pulse !== '' && (pulseVal > 100 || pulseVal < 55)) {
    alerts.pulse = true;
  }

  const spo2Val = Number(vitals.spo2);
  if (!Number.isNaN(spo2Val) && vitals.spo2 !== '' && spo2Val < 95) {
    alerts.spo2 = true;
  }

  const rbsVal = Number(vitals.rbs);
  if (!Number.isNaN(rbsVal) && vitals.rbs !== '' && rbsVal > 200) {
    alerts.rbs = true;
  }

  return alerts;
};

export const formatTokenNumber = (tokenNo, fallbackIndex = 1) => {
  if (!tokenNo) return `#${String(fallbackIndex).padStart(2, '0')}`;
  const digits = String(tokenNo).replace(/\D/g, '');
  if (!digits) return String(tokenNo);
  return `#${digits.padStart(2, '0')}`;
};

export const formatWaitingTime = (visit, nowMs = Date.now()) => {
  if (visit?.createdAt) {
    const diffMin = Math.max(0, Math.round((nowMs - new Date(visit.createdAt).getTime()) / 60000));
    if (diffMin < 60) return `${diffMin}m`;
    const hrs = Math.floor(diffMin / 60);
    const rem = diffMin % 60;
    return `${hrs}h ${rem}m`;
  }
  if (visit?.date && visit?.start) {
    const parsed = new Date(`${visit.date}T${visit.start}:00`);
    if (!Number.isNaN(parsed.getTime())) {
      const diffMin = Math.max(0, Math.round((nowMs - parsed.getTime()) / 60000));
      if (diffMin < 60) return `${diffMin}m`;
      if (diffMin < 600) return `${Math.floor(diffMin / 60)}h ${diffMin % 60}m`;
    }
  }
  return '0m';
};

export const computeFollowUpDate = (followUpOption) => {
  if (!followUpOption || followUpOption === 'None') return '';
  const now = new Date();
  const daysMap = {
    '3 Days': 3,
    '5 Days': 5,
    '7 Days': 7,
    '1 Month': 30,
  };
  const days = daysMap[followUpOption] || 0;
  if (!days) return '';
  now.setDate(now.getDate() + days);
  return now.toISOString().slice(0, 10);
};
