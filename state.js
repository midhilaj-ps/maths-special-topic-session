/**
 * SIMMATHS Portal State Store, Security Shield & Seed Schema
 */
export const CURRENT_DATA_VERSION = 'v11_staff_management_and_5min_alerts';

const PORTAL_SEC = {
  failedAttempts: 0,
  lockoutUntil: 0,
  MAX_ATTEMPTS: 5,
  LOCKOUT_MS: 30000,
  escapeHTML(str) {
    return String(str || '').replace(/[&<>"'`/]/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
      "'": '&#39;', '`': '&#96;', '/': '&#x2F;'
    }[c]));
  },
  hasUnsafeInput(str) {
    return /<\s*script|javascript:|vbscript:|on(?:error|load|click|mouseover)\s*=|document\.cookie/i.test(String(str || ''));
  },
  isSafeUrl(url) {
    const clean = String(url || '').trim();
    return /^https:\/\//i.test(clean) || /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\//i.test(clean);
  }
};

export { PORTAL_SEC };

export const store = {
  portalData: null,
  activeSession: null,
  authToken: localStorage.getItem('simmaths_auth_token') || '',
  currentRole: 'student',
  currentStudentId: 'SIM-101',
  currentStaffId: 'STAFF-01',
  currentFilter: 'ALL',
  currentBatchFilter: 'ALL',
  currentAdminTab: 'students',
  currentLoginTab: 'student',
  countdownInterval: null,
  activeRosterBatchId: null,
  tempAttendance: {},
  websiteLeads: [],
};

const DEFAULT_SEED_DATA = {
  settings: {
    instituteName: "SIMMATHS - Online Maths Training by EEYES",
    helpline: "8590987327",
    email: "simmathskerala@gmail.com",
    corporateEntity: "EEYES EXPORTS AND IMPORTS LLP",
    corporateAddress: "16/543, PANAPARAMBIL BUILDINGS, Udumbannur, Karimannoor, Thodupuzha, Idukki- 685595, Kerala, India",
    alertLeadTimeMinutes: 15,
    feeGracePeriodDays: 3
  },
  staff: [
    {
      id: "STAFF-01",
      username: "midhilaj",
      name: "Midhilaj P. S.",
      designation: "Founder & Senior Maths Mentor",
      phone: "8590987327",
      email: "simmathskerala@gmail.com",
      password: "sim",
      assignedBatches: ["batch-10-cbse", "batch-speed-maths"],
      monthlySalary: 35000,
      perClassRate: 750,
      classesTakenThisMonth: 22,
      attendanceRate: 100,
      joinedDate: "2024-01-01",
      address: {
        house: "Poovathummoottil House",
        locality: "Udumbannur",
        postOffice: "Karimannoor P.O.",
        district: "Idukki",
        state: "Kerala",
        pincode: "685595"
      },
      bankDetails: {
        accountHolderName: "Midhilaj P. S.",
        bankName: "State Bank of India (SBI)",
        accountNumber: "98210023456789",
        ifsc: "SBIN0004561",
        branch: "Thodupuzha",
        upiId: "8590987327@okaxis"
      },
      payoutHistory: [
        {
          payoutId: "PAY-SIM-2026-10",
          month: "October 2026",
          amount: 35000,
          classes: 24,
          status: "PAID",
          date: "2026-11-05",
          method: "Direct Bank NEFT",
          remarks: "October mentor remuneration credited."
        },
        {
          payoutId: "PAY-SIM-2026-11",
          month: "November 2026",
          amount: 35000,
          classes: 22,
          status: "APPROVED",
          date: "2026-12-05",
          method: "Direct Bank NEFT",
          remarks: "November cycle approved for disbursement."
        }
      ]
    },
    {
      id: "STAFF-02",
      username: "anjali",
      name: "Dr. Anjali Verma",
      designation: "Higher Secondary & Calculus Mentor",
      phone: "9847123999",
      email: "anjali.calc@gmail.com",
      password: "sim",
      assignedBatches: ["batch-12-calc"],
      monthlySalary: 32000,
      perClassRate: 800,
      classesTakenThisMonth: 16,
      attendanceRate: 98,
      joinedDate: "2025-04-15",
      address: {
        house: "Sreerangam Villa, Ward 4",
        locality: "Kalloor Road",
        postOffice: "Karimannoor P.O.",
        district: "Idukki",
        state: "Kerala",
        pincode: "685581"
      },
      bankDetails: {
        accountHolderName: "Dr. Anjali Verma",
        bankName: "Federal Bank",
        accountNumber: "45120011223344",
        ifsc: "FDRL0001234",
        branch: "Karimannoor",
        upiId: "anjali.verma@okhdfcbank"
      },
      payoutHistory: [
        {
          payoutId: "PAY-SIM-2026-10",
          month: "October 2026",
          amount: 32000,
          classes: 18,
          status: "PAID",
          date: "2026-11-05",
          method: "Direct Bank NEFT",
          remarks: "October remuneration credited successfully."
        }
      ]
    },
    {
      id: "STAFF-03",
      username: "menon",
      name: "Prof. K. R. Menon",
      designation: "Competitive Exams & Quantitative Lead",
      phone: "9447112233",
      email: "menon.maths@gmail.com",
      password: "sim",
      assignedBatches: ["batch-psc-govt"],
      monthlySalary: 25000,
      perClassRate: 600,
      classesTakenThisMonth: 18,
      attendanceRate: 100,
      joinedDate: "2025-06-01",
      address: {
        house: "Krishna Kripa, Temple Road",
        locality: "Udumbannur Junction",
        postOffice: "Udumbannur P.O.",
        district: "Idukki",
        state: "Kerala",
        pincode: "685595"
      },
      bankDetails: {
        accountHolderName: "Prof. K. R. Menon",
        bankName: "Canara Bank",
        accountNumber: "67120099887766",
        ifsc: "CNRB0002134",
        branch: "Udumbannur",
        upiId: "menon.maths@canara"
      },
      payoutHistory: [
        {
          payoutId: "PAY-SIM-2026-10",
          month: "October 2026",
          amount: 25000,
          classes: 20,
          status: "PAID",
          date: "2026-11-05",
          method: "Direct Bank NEFT",
          remarks: "October faculty allowance credited."
        }
      ]
    }
  ],
  batches: [
    {
      id: "batch-10-cbse",
      name: "Class 10 CBSE - Board Maths Mastery",
      grade: "Class 10 (CBSE)",
      teacher: "Midhilaj P. S.",
      teacherId: "STAFF-01",
      meetUrl: "https://meet.google.com/sim-math-cbse",
      days: ["Monday", "Wednesday", "Friday"],
      time: "19:00",
      duration: 60,
      monthlyFee: 1500,
      capacity: 15,
      description: "Quadratic equations, Trigonometry, Coordinate geometry & Circle proofs."
    },
    {
      id: "batch-12-calc",
      name: "Class 11 & 12 - Calculus & Algebra Intensive",
      grade: "Class 11 & 12 / JEE",
      teacher: "Dr. Anjali Verma",
      teacherId: "STAFF-02",
      meetUrl: "https://meet.google.com/sim-math-calc",
      days: ["Tuesday", "Thursday", "Saturday"],
      time: "20:00",
      duration: 75,
      monthlyFee: 2000,
      capacity: 15,
      description: "Differential & Integral Calculus, Vectors, 3D Geometry & Probability."
    },
    {
      id: "batch-speed-maths",
      name: "Speed Maths & Vedic Mental Hacks",
      grade: "Classes 6–12 & Aspirants",
      teacher: "Midhilaj P. S.",
      teacherId: "STAFF-01",
      meetUrl: "https://meet.google.com/sim-math-speed",
      days: ["Saturday", "Sunday"],
      time: "18:00",
      duration: 60,
      monthlyFee: 1200,
      capacity: 15,
      description: "Fast 3-sec multiplication, cube roots, percentage cross methods & mental tricks."
    },
    {
      id: "batch-psc-govt",
      name: "Competitive Exams & PSC Quantitative Aptitude",
      grade: "PSC, SSC & Bank Aspirants",
      teacher: "Prof. K. R. Menon",
      teacherId: "STAFF-03",
      meetUrl: "https://meet.google.com/sim-math-psc",
      days: ["Monday", "Wednesday", "Friday"],
      time: "20:30",
      duration: 60,
      monthlyFee: 1800,
      capacity: 20,
      description: "Time & Work, Ratio Alligation, Data Interpretation & Speed Number Systems."
    }
  ],
  students: [
    {
      id: "SIM-101",
      name: "Arjun Krishna",
      phone: "8590987327",
      email: "arjun.k@gmail.com",
      password: "sim",
      grade: "Class 10 (CBSE)",
      batchId: "batch-10-cbse",
      monthlyFee: 1500,
      lastPaidDate: "2026-11-20",
      validUntil: "2026-12-20",
      status: "ACTIVE",
      joinedDate: "2026-09-01",
      attendance: {
        total: 20,
        attended: 19,
        missed: 1,
        percentage: 95,
        history: [
          { date: "2026-11-27", topic: "Quadratic Roots & Nature of Discriminant", status: "PRESENT" },
          { date: "2026-11-25", topic: "Factorisation by Splitting Middle Term", status: "PRESENT" },
          { date: "2026-11-23", topic: "Standard Form of Quadratic Equations", status: "PRESENT" },
          { date: "2026-11-20", topic: "Trigonometric Heights & Distances Part 2", status: "PRESENT" },
          { date: "2026-11-18", topic: "Heights & Distances Application Problems", status: "ABSENT" }
        ]
      },
      examResults: [
        {
          examId: "EX-104",
          title: "Quadratic Equations Mastery Test",
          date: "2026-11-22",
          score: 24,
          maxScore: 25,
          percentage: 96,
          grade: "A+",
          remarks: "Excellent speed in discriminant analysis and word problems."
        },
        {
          examId: "EX-103",
          title: "Trigonometric Identities & Proofs Unit Assessment",
          date: "2026-11-12",
          score: 23,
          maxScore: 25,
          percentage: 92,
          grade: "A",
          remarks: "Strong conceptual clarity in sin/cos reciprocal identities."
        }
      ],
      paymentHistory: [
        {
          txnId: "TXN-SIM-849201",
          date: "2026-11-20",
          amount: 1500,
          method: "UPI (GPay)",
          status: "PAID"
        }
      ]
    }
  ],
  dispatchLogs: [
    {
      id: "LOG-9921",
      timestamp: "Today @ 6:45 PM",
      batchId: "batch-10-cbse",
      studentName: "Arjun Krishna",
      studentId: "SIM-101",
      type: "MEET_DISPATCH",
      channel: "EMAIL & WHATSAPP",
      meetUrl: "https://meet.google.com/sim-math-cbse",
      details: "Automated 15-min pre-class link dispatched to arjun.k@gmail.com & WhatsApp 8590987327.",
      status: "SUCCESS"
    },
    {
      id: "LOG-9920",
      timestamp: "Today @ 6:45 PM",
      batchId: "batch-10-cbse",
      studentName: "Meera Santhosh",
      studentId: "SIM-104",
      type: "ACCESS_RESTRICTED",
      channel: "WHATSAPP_WARNING",
      meetUrl: "BLOCKED",
      details: "Subscription fee overdue since Nov 25. Google Meet link withheld. Payment warning dispatched to 9744556677.",
      status: "WARNING"
    }
  ]
};

export { DEFAULT_SEED_DATA };
