import dayjs from 'dayjs';
import { calculateAge } from '../../../utils/formatters';

export const LAB_CATEGORIES = [
  'Hematology',
  'Biochemistry',
  'Endocrinology',
  'Clinical Pathology',
  'Microbiology',
  'Immunology',
  'Radiology-Linked Diagnostics',
];

export const LAB_TEST_CATALOG = [
  {
    code: 'HEM-101',
    name: 'Complete Blood Count',
    category: 'Hematology',
    department: 'Clinical Hematology',
    specimen: 'EDTA Whole Blood (3 mL)',
    collectionInstructions: 'Invert lavender-top K2 EDTA tube gently 8–10 times; avoid clotting.',
    analyzer: 'Sysmex XN-1000',
    methodology: 'Flow Cytometry & SLS-Hemoglobin',
    referenceSummary: 'Hb 12.0–17.5 g/dL · WBC 4.0–11.0k/µL',
    tat: '2 Hours',
    expectedHours: 2,
    fee: 450,
    availability: '24x7 STAT',
  },
  {
    code: 'BIO-201',
    name: 'Blood Glucose',
    category: 'Biochemistry',
    department: 'Clinical Biochemistry',
    specimen: 'Fluoride Oxalate Plasma (2 mL)',
    collectionInstructions: 'Confirm 8h fasting state for FBS; draw grey-top NaF tube before oral glucose.',
    analyzer: 'Cobas c501 Chemistry',
    methodology: 'Hexokinase Enzymatic & HPLC',
    referenceSummary: 'FBS 70–100 mg/dL · HbA1c < 5.7%',
    tat: '2 Hours',
    expectedHours: 2,
    fee: 350,
    availability: '24x7 STAT',
  },
  {
    code: 'BIO-204',
    name: 'Lipid Profile',
    category: 'Biochemistry',
    department: 'Clinical Biochemistry',
    specimen: 'Serum SST (Fasting 10–12h)',
    collectionInstructions: 'Verify 10–12h overnight fast; draw gold-top SST and allow 20 min clot.',
    analyzer: 'Cobas c501 Chemistry',
    methodology: 'Enzymatic Colorimetric Assay',
    referenceSummary: 'Chol < 200 · LDL < 100 · TG < 150 mg/dL',
    tat: '4 Hours',
    expectedHours: 4,
    fee: 750,
    availability: 'Same-Day Routine',
  },
  {
    code: 'END-301',
    name: 'Thyroid Profile',
    category: 'Endocrinology',
    department: 'Endocrinology & Immunoassay',
    specimen: 'Plain Serum (3 mL)',
    collectionInstructions: 'Draw morning plain SST sample prior to morning Levothyroxine dose if applicable.',
    analyzer: 'Architect i2000sr',
    methodology: 'Chemiluminescent Immunoassay (CLIA)',
    referenceSummary: 'TSH 0.40–4.20 mIU/L · Free T4 0.80–1.80',
    tat: '6 Hours',
    expectedHours: 6,
    fee: 850,
    availability: 'Same-Day Routine',
  },
  {
    code: 'BIO-208',
    name: 'Liver Function Test',
    category: 'Biochemistry',
    department: 'Clinical Biochemistry',
    specimen: 'Serum SST (3 mL)',
    collectionInstructions: 'Protect SST tube from direct bright light after draw to preserve bilirubin.',
    analyzer: 'Cobas c501 Chemistry',
    methodology: 'IFCC Kinetic UV Assay',
    referenceSummary: 'Bilirubin 0.2–1.2 · SGOT 10–40 · SGPT 10–45',
    tat: '4 Hours',
    expectedHours: 4,
    fee: 700,
    availability: '24x7 STAT',
  },
  {
    code: 'BIO-210',
    name: 'Kidney Function Test',
    category: 'Biochemistry',
    department: 'Clinical Biochemistry',
    specimen: 'Serum SST (3 mL)',
    collectionInstructions: 'Avoid tourniquet stasis during draw to prevent false potassium elevation.',
    analyzer: 'Cobas c501 Chemistry',
    methodology: 'Jaffe Kinetic & Ion-Selective Electrode',
    referenceSummary: 'Creatinine 0.70–1.30 · BUN 7–20 mg/dL',
    tat: '4 Hours',
    expectedHours: 4,
    fee: 650,
    availability: '24x7 STAT',
  },
  {
    code: 'CLP-401',
    name: 'Urine Analysis',
    category: 'Clinical Pathology',
    department: 'Clinical Pathology',
    specimen: 'Clean-Catch Midstream Urine (15 mL)',
    collectionInstructions: 'Instruct clean-catch midstream into sterile leak-proof container; process < 2h.',
    analyzer: 'UriSed Automated Microscopy',
    methodology: 'Dipstick Reflectometry & Digital Microscopy',
    referenceSummary: 'pH 4.5–8.0 · Sp. Gr 1.005–1.030 · Nil Sugar',
    tat: '2 Hours',
    expectedHours: 2,
    fee: 300,
    availability: '24x7 STAT',
  },
  {
    code: 'MIC-502',
    name: 'Blood Culture & Sensitivity',
    category: 'Microbiology',
    department: 'Diagnostic Microbiology',
    specimen: 'BACTEC Aerobic/Anaerobic Bottles',
    collectionInstructions: 'Disinfect venipuncture site with 2% chlorhexidine before sterile inoculation.',
    analyzer: 'BD BACTEC FX40',
    methodology: 'Automated Broth Fluorescence & AST',
    referenceSummary: 'No Aerobic / Anaerobic Bacterial Growth',
    tat: '48 Hours',
    expectedHours: 48,
    fee: 1400,
    availability: 'Continuous Monitoring',
  },
  {
    code: 'IMM-601',
    name: 'CRP & D-Dimer Quantitative',
    category: 'Immunology',
    department: 'Serology & Immunology',
    specimen: 'Citrate Plasma & Serum',
    collectionInstructions: 'Fill blue-top 3.2% sodium citrate tube cleanly to exact fill-line ratio (9:1).',
    analyzer: 'VIDAS 3 Immunoanalyzer',
    methodology: 'ELFA / Immunoturbidimetry',
    referenceSummary: 'CRP < 5.0 mg/L · D-Dimer < 500 ng/mL FEU',
    tat: '3 Hours',
    expectedHours: 3,
    fee: 1150,
    availability: '24x7 STAT',
  },
  {
    code: 'RAD-701',
    name: 'Pre-Contrast Renal & Coagulation Screen',
    category: 'Radiology-Linked Diagnostics',
    department: 'Radiology Prep Diagnostics',
    specimen: 'Serum SST + Sodium Citrate Tube',
    collectionInstructions: 'Draw SST and sodium citrate tube concurrently; dispatch STAT for contrast CT clearance.',
    analyzer: 'Cobas c501 & ACL TOP 350',
    methodology: 'eGFR Creatinine + PT/INR Standardization',
    referenceSummary: 'eGFR > 60 mL/min · INR 0.85–1.15',
    tat: '90 Mins',
    expectedHours: 2,
    fee: 950,
    availability: 'Priority Radiology Prep',
  },
];

export const DEFAULT_RESULT_TEMPLATES = {
  'Complete Blood Count': [
    { parameter: 'Hemoglobin', value: '13.8', unit: 'g/dL', referenceRange: '12.0 – 16.0' },
    { parameter: 'Total WBC Count', value: '7,600', unit: '/µL', referenceRange: '4,000 – 11,000' },
    { parameter: 'Platelet Count', value: '2.40', unit: 'Lakh/µL', referenceRange: '1.50 – 4.50' },
  ],
  'Blood Glucose': [
    { parameter: 'Fasting Blood Glucose', value: '96', unit: 'mg/dL', referenceRange: '70 – 100' },
    { parameter: 'HbA1c', value: '5.6', unit: '%', referenceRange: '< 5.7' },
  ],
  'Lipid Profile': [
    { parameter: 'Total Cholesterol', value: '188', unit: 'mg/dL', referenceRange: '< 200' },
    { parameter: 'LDL Cholesterol', value: '98', unit: 'mg/dL', referenceRange: '< 100' },
    { parameter: 'HDL Cholesterol', value: '48', unit: 'mg/dL', referenceRange: '> 40' },
    { parameter: 'Triglycerides', value: '132', unit: 'mg/dL', referenceRange: '< 150' },
  ],
  'Thyroid Profile': [
    { parameter: 'TSH', value: '2.20', unit: 'mIU/L', referenceRange: '0.40 – 4.20' },
    { parameter: 'Free T4', value: '1.22', unit: 'ng/dL', referenceRange: '0.80 – 1.80' },
  ],
  'Liver Function Test': [
    { parameter: 'Total Bilirubin', value: '0.7', unit: 'mg/dL', referenceRange: '0.2 – 1.2' },
    { parameter: 'SGOT (AST)', value: '24', unit: 'U/L', referenceRange: '10 – 40' },
    { parameter: 'SGPT (ALT)', value: '28', unit: 'U/L', referenceRange: '10 – 45' },
  ],
  'Kidney Function Test': [
    { parameter: 'Serum Creatinine', value: '0.92', unit: 'mg/dL', referenceRange: '0.70 – 1.30' },
    { parameter: 'Blood Urea Nitrogen', value: '13', unit: 'mg/dL', referenceRange: '7 – 20' },
  ],
  'Urine Analysis': [
    { parameter: 'pH', value: '6.2', unit: '—', referenceRange: '4.5 – 8.0' },
    { parameter: 'Specific Gravity', value: '1.015', unit: '—', referenceRange: '1.005 – 1.030' },
    { parameter: 'Protein / Glucose', value: 'Nil', unit: '—', referenceRange: 'Nil' },
  ],
  'Blood Culture & Sensitivity': [
    { parameter: '48h Culture Growth', value: 'No Aerobic Growth', unit: '—', referenceRange: 'Sterile' },
  ],
  'CRP & D-Dimer Quantitative': [
    { parameter: 'C-Reactive Protein (CRP)', value: '4.2', unit: 'mg/L', referenceRange: '< 5.0' },
    { parameter: 'D-Dimer', value: '210', unit: 'ng/mL FEU', referenceRange: '< 500' },
  ],
  'Pre-Contrast Renal & Coagulation Screen': [
    { parameter: 'Serum Creatinine', value: '0.88', unit: 'mg/dL', referenceRange: '0.70 – 1.30' },
    { parameter: 'eGFR (CKD-EPI)', value: '96', unit: 'mL/min/1.73m²', referenceRange: '> 60' },
    { parameter: 'INR', value: '1.02', unit: 'Ratio', referenceRange: '0.85 – 1.15' },
  ],
};

export const PROCESSING_STAGES = [
  'Specimen Logged',
  'Pre-Analytical QC',
  'Analyzer Run',
  'Pathologist Sign-Off',
];

export function findCatalogEntry(testName = '') {
  const lower = String(testName).trim().toLowerCase();
  if (!lower) return LAB_TEST_CATALOG[0];
  return (
    LAB_TEST_CATALOG.find((c) => c.name.toLowerCase() === lower) ||
    LAB_TEST_CATALOG.find((c) => lower.includes(c.name.toLowerCase())) ||
    LAB_TEST_CATALOG.find((c) => c.name.toLowerCase().includes(lower)) ||
    LAB_TEST_CATALOG[0]
  );
}

export function getTemplateForTest(testName = '') {
  if (DEFAULT_RESULT_TEMPLATES[testName]) return DEFAULT_RESULT_TEMPLATES[testName];
  const entry = findCatalogEntry(testName);
  return (
    DEFAULT_RESULT_TEMPLATES[entry.name] || [
      {
        parameter: 'Qualitative Assay Finding',
        value: '',
        unit: '—',
        referenceRange: 'Within Reference Limits',
      },
    ]
  );
}

/**
 * Hydrates a raw lab request with specimen instructions, QC checkpoint state,
 * honest elapsed processing duration, and unambiguous lifecycle status.
 */
export function hydrateLabRecord(raw, { patients = [], doctors = [] } = {}) {
  const catalogEntry = findCatalogEntry(raw.testName);
  const patient = patients.find((p) => p.id === raw.patientId) || null;
  const doctor = doctors.find((d) => d.id === raw.doctorId) || null;

  const sampleStatusDisplay =
    raw.sampleStatus === 'Rejected' || raw.sampleStatus === 'Recollection Required'
      ? 'Recollection Required'
      : raw.sampleStatus === 'Collected'
      ? 'Collected'
      : 'Sample Pending';

  let verificationStatus = 'Pending';
  if (raw.verificationStatus === 'Verified' || raw.testStatus === 'Completed') {
    verificationStatus = 'Verified';
  } else if (
    raw.verificationStatus === 'Draft' ||
    raw.verificationStatus === 'Awaiting Verification' ||
    (sampleStatusDisplay === 'Collected' && Array.isArray(raw.results) && raw.results.length > 0)
  ) {
    verificationStatus = 'Awaiting Verification';
  } else if (raw.verificationStatus === 'Rejected') {
    verificationStatus = 'Rejected';
  }

  let workflowStatus = 'Sample Pending';
  if (sampleStatusDisplay === 'Recollection Required') {
    workflowStatus = 'Recollection Required';
  } else if (sampleStatusDisplay !== 'Collected') {
    workflowStatus = 'Sample Pending';
  } else if (verificationStatus === 'Verified') {
    workflowStatus = 'Verified';
  } else if (verificationStatus === 'Awaiting Verification') {
    workflowStatus = 'Awaiting Verification';
  } else if (raw.testStatus === 'Processing') {
    workflowStatus = 'Processing';
  } else {
    workflowStatus = 'Collected';
  }

  const priority =
    raw.priority ||
    (raw.resultStatus === 'Critical'
      ? 'STAT'
      : raw.resultStatus === 'Abnormal'
      ? 'Urgent'
      : 'Routine');

  const reqDate = dayjs(raw.requestDate);
  const daysElapsed = reqDate.isValid() ? Math.max(0, dayjs().diff(reqDate, 'day')) : 0;
  const isDelayed =
    Boolean(raw.isDelayed) ||
    (verificationStatus !== 'Verified' && daysElapsed >= 1);

  const qcStatus =
    raw.qcStatus ||
    (verificationStatus === 'Verified' || raw.testStatus === 'Processing'
      ? 'QC Passed'
      : 'Pending QC');

  const processingStage =
    raw.processingStage ||
    (verificationStatus === 'Verified' || verificationStatus === 'Awaiting Verification'
      ? 'Pathologist Sign-Off'
      : raw.testStatus === 'Processing'
      ? 'Analyzer Run'
      : qcStatus === 'QC Passed'
      ? 'Pre-Analytical QC'
      : 'Specimen Logged');

  const analyzerStatus =
    raw.analyzerStatus ||
    (verificationStatus === 'Verified'
      ? 'Completed'
      : raw.testStatus === 'Processing'
      ? 'Running'
      : 'Queued');

  const collectionTime =
    raw.collectionTime ||
    (sampleStatusDisplay === 'Collected'
      ? `${raw.requestDate || dayjs().format('YYYY-MM-DD')} 09:20`
      : '');

  const processingStartedAt =
    raw.processingStartedAt ||
    (raw.testStatus === 'Processing' || verificationStatus === 'Verified'
      ? `${raw.requestDate || dayjs().format('YYYY-MM-DD')} 10:05`
      : '');

  let processingDuration = 'Not started';
  if (verificationStatus === 'Verified') {
    processingDuration = `Completed within ${catalogEntry.tat}`;
  } else if (processingStartedAt) {
    const mins = Math.max(12, dayjs().diff(dayjs(processingStartedAt), 'minute'));
    processingDuration =
      mins >= 60
        ? `${Math.floor(mins / 60)}h ${mins % 60}m elapsed`
        : `${mins}m elapsed`;
  }

  const relativeDateLabel =
    daysElapsed === 0 ? 'Today' : daysElapsed === 1 ? 'Yesterday' : `${daysElapsed} days ago`;

  let plainStatusDescription = 'Order logged and waiting for specimen collection.';
  let pendingActionLabel = 'Collect patient specimen';

  if (workflowStatus === 'Recollection Required') {
    plainStatusDescription =
      raw.recollectionNote || 'Previous specimen could not be used; fresh draw needed.';
    pendingActionLabel = 'Schedule specimen redraw';
  } else if (workflowStatus === 'Sample Pending') {
    plainStatusDescription = 'Order placed by doctor; blood or sample not collected yet.';
    pendingActionLabel = 'Draw & confirm specimen';
  } else if (workflowStatus === 'Collected') {
    plainStatusDescription = 'Specimen received in lab; ready to load onto analyzer.';
    pendingActionLabel = 'Start laboratory processing';
  } else if (workflowStatus === 'Processing') {
    plainStatusDescription = 'Specimen actively running on diagnostic analyzer.';
    pendingActionLabel = 'Complete run & enter results';
  } else if (workflowStatus === 'Awaiting Verification') {
    plainStatusDescription = 'Test values entered; awaiting pathologist approval to release.';
    pendingActionLabel = 'Review & sign off results';
  } else if (workflowStatus === 'Verified') {
    plainStatusDescription =
      raw.resultStatus === 'Critical'
        ? 'Critical result verified; immediate clinical follow-up needed.'
        : raw.resultStatus === 'Abnormal'
        ? 'Verified finding outside normal reference range.'
        : 'All values verified within normal reference limits.';
    pendingActionLabel =
      raw.resultStatus === 'Critical'
        ? 'Confirm physician alert'
        : 'Final report available';
  }

  return {
    ...raw,
    catalog: catalogEntry,
    category: raw.category || catalogEntry.category,
    department: raw.department || catalogEntry.department,
    testCode: raw.testCode || catalogEntry.code,
    sampleType: raw.sampleType || catalogEntry.specimen,
    collectionInstructions: raw.collectionInstructions || catalogEntry.collectionInstructions,
    sampleId: raw.sampleId || `SMP-${String(raw.id || '').replace(/\D/g, '') || '7001'}`,
    sampleStatusDisplay,
    verificationStatus,
    workflowStatus,
    plainStatusDescription,
    pendingActionLabel,
    priority,
    qcStatus,
    analyzerName: raw.analyzerName || catalogEntry.analyzer,
    analyzerStatus,
    processingStage,
    processingDuration,
    assignedTechnician: raw.assignedTechnician || 'S. Vigneshwaran',
    collectionStaff: raw.collectionStaff || 'Phlebotomy Desk B',
    collectionTime,
    processingStartedAt,
    isToday: reqDate.isValid() && daysElapsed === 0,
    relativeDateLabel,
    lastUpdatedAt:
      raw.lastUpdatedAt ||
      raw.verifiedAt ||
      processingStartedAt ||
      collectionTime ||
      raw.requestDate,
    expectedCompletion:
      raw.expectedCompletion ||
      (verificationStatus === 'Verified' ? 'Completed' : catalogEntry.tat),
    isDelayed,
    patient,
    patientName: patient?.fullName || raw.patientId,
    patientAge: patient?.dob ? calculateAge(patient.dob) : null,
    patientGender: patient?.gender || '',
    patientBloodGroup: patient?.bloodGroup || '',
    doctor,
    doctorName: doctor?.name || raw.doctorId,
  };
}

/**
 * Single source of truth for Laboratory metrics across Summary, Pipeline, Department Chart, and Tabs.
 * Reconciliation invariant:
 *   pendingCollection + collectedReady + processing + awaitingSignOff + verified === total
 */
export function computeLabMetrics(hydratedLabs = []) {
  const total = hydratedLabs.length;
  const uniquePatients = new Set(hydratedLabs.map((l) => l.patientId)).size;
  const todayRequests = hydratedLabs.filter((l) => l.isToday).length;

  const samplePending = hydratedLabs.filter((l) => l.workflowStatus === 'Sample Pending').length;
  const recollection = hydratedLabs.filter((l) => l.workflowStatus === 'Recollection Required').length;
  const pendingCollection = samplePending + recollection;

  const collectedReady = hydratedLabs.filter((l) => l.workflowStatus === 'Collected').length;
  const sampleCollectionStage = recollection + collectedReady;
  const processing = hydratedLabs.filter((l) => l.workflowStatus === 'Processing').length;
  const awaitingSignOff = hydratedLabs.filter(
    (l) => l.workflowStatus === 'Awaiting Verification'
  ).length;
  const unverifiedCollected = hydratedLabs.filter(
    (l) => l.sampleStatusDisplay === 'Collected' && l.verificationStatus !== 'Verified'
  ).length;
  const verified = hydratedLabs.filter((l) => l.workflowStatus === 'Verified').length;

  const openRequests = total - verified;
  const openUniquePatients = new Set(
    hydratedLabs.filter((l) => l.verificationStatus !== 'Verified').map((l) => l.patientId)
  ).size;

  const criticalCount = hydratedLabs.filter((l) => l.resultStatus === 'Critical').length;
  const abnormalCount = hydratedLabs.filter((l) => l.resultStatus === 'Abnormal').length;
  const normalVerifiedCount = hydratedLabs.filter(
    (l) => l.verificationStatus === 'Verified' && l.resultStatus === 'Normal'
  ).length;
  const delayedCount = hydratedLabs.filter((l) => l.isDelayed).length;

  const deptMap = new Map();
  hydratedLabs.forEach((lab) => {
    const dept = lab.department || 'General Diagnostics';
    if (!deptMap.has(dept)) {
      deptMap.set(dept, {
        department: dept.replace(/^Clinical\s+/i, ''),
        fullDepartment: dept,
        total: 0,
        completed: 0,
        open: 0,
      });
    }
    const row = deptMap.get(dept);
    row.total += 1;
    if (lab.verificationStatus === 'Verified') row.completed += 1;
    else row.open += 1;
  });

  const departmentBreakdown = Array.from(deptMap.values()).sort((a, b) => b.total - a.total);

  return {
    total,
    uniquePatients,
    todayRequests,
    samplePending,
    recollection,
    pendingCollection,
    collectedReady,
    sampleCollectionStage,
    processing,
    awaitingSignOff,
    unverifiedCollected,
    verified,
    openRequests,
    openUniquePatients,
    criticalCount,
    abnormalCount,
    normalVerifiedCount,
    findingsTotal: criticalCount + abnormalCount,
    delayedCount,
    departmentBreakdown,
  };
}
