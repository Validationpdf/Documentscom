const certificatesDB = [
  {
    id: "ESSTA26130",
    barcode: "ESSTA26130",
    holderName: "Osama Aziz Hudairy",
    employer: "Tariq Al-Tashied Company",
    courseTitle: "Lorry Loader Crane Operator",
    courseDetails: "MFG: CORMACH — CAPACITY: 10000 Kg — Model: 40400E6\nMFG: PALFINGER — CAPACITY: 8500 Kg — Model: PK26000D\nMFG: TADANO — CAPACITY: 2930 Kg — Model: ZR365",
    completionDate: "07/05/2026",
    expiryDate: "06/05/2027",
    instructor: "Ahmed Ali",
    category: "Heavy Equipment",
    status: "valid"
  },
  {
    id: "CSF-2024-001",
    barcode: "1234567890",
    holderName: "James Carter",
    employer: "Al-Rashid Construction LLC",
    courseTitle: "Scaffolding Supervisor",
    courseDetails: "Advanced scaffolding erection, inspection & dismantling\nWorking at Height Safety — LEEA Approved",
    completionDate: "12/01/2025",
    expiryDate: "11/01/2027",
    instructor: "Michael Torres",
    category: "Safety & Rigging",
    status: "valid"
  },
  {
    id: "CSF-2024-002",
    barcode: "0987654321",
    holderName: "Sarah Mitchell",
    employer: "Gulf Energy Solutions",
    courseTitle: "Rigger & Slinger Operator",
    courseDetails: "Rigging fundamentals, load calculations & lifting operations\nISO 23853 Compliance — DROPS Certified",
    completionDate: "03/03/2025",
    expiryDate: "02/03/2027",
    instructor: "David Harrington",
    category: "Lifting Operations",
    status: "valid"
  },
  {
    id: "CSF-2024-003",
    barcode: "1122334455",
    holderName: "Mohammed Al-Zahrani",
    employer: "Petroline Engineering Co.",
    courseTitle: "Overhead Crane Operator",
    courseDetails: "Bridge & gantry crane operations\nLoad handling, safety checks & emergency procedures",
    completionDate: "15/06/2024",
    expiryDate: "14/06/2025",
    instructor: "Robert Kim",
    category: "Heavy Equipment",
    status: "expired"
  },
  {
    id: "CSF-2025-001",
    barcode: "5544332211",
    holderName: "Elena Vasquez",
    employer: "Apex Industrial Services",
    courseTitle: "First Aid & Emergency Response",
    courseDetails: "Basic life support, CPR & AED operation\nWorkplace first aid — IADC Approved Program",
    completionDate: "20/02/2025",
    expiryDate: "19/02/2028",
    instructor: "Dr. Fiona Walsh",
    category: "HSE & Medical",
    status: "valid"
  },
  {
    id: "CSF-2025-002",
    barcode: "6677889900",
    holderName: "Ahmed Hassan Al-Farsi",
    employer: "National Oil & Gas Corp.",
    courseTitle: "Fire Watcher & Prevention",
    courseDetails: "Hot work permits, fire prevention & extinguisher operations\nEmergency evacuation procedures & fire watch duties",
    completionDate: "10/04/2025",
    expiryDate: "09/04/2027",
    instructor: "Lisa Brennan",
    category: "Fire & Safety",
    status: "valid"
  }
];

function findCertificate(query) {
  const q = query.trim().toUpperCase();
  return certificatesDB.find(c =>
    c.id.toUpperCase() === q ||
    c.barcode.toUpperCase() === q
  ) || null;
}
