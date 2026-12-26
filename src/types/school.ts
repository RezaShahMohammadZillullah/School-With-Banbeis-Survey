export type UserRole = 'admin' | 'committee' | 'teacher' | 'guardian';
export type Lang = 'en' | 'bn';

export type ModuleId =
  | 'dashboard'
  | 'committee'
  | 'admission'
  | 'students'
  | 'attendance'
  | 'academics'
  | 'exams'
  | 'eca'
  | 'character'
  | 'accounts'
  | 'hr'
  | 'notices'
  | 'operations'
  | 'documents'
  | 'banbeis'
  | 'modules'
  | 'settings';

export type ToggleableModuleId = Exclude<ModuleId, 'dashboard' | 'modules' | 'settings'>;

export interface SchoolBranding {
  name: string;
  shortName: string;
  eiin: string;
  address: string;
  phone: string;
  email: string;
  motto: string;
  academicYear: string;
  principalName: string;
  brandColor: string;
  logoPreset: 'crest' | 'book' | 'shield' | 'star' | 'custom';
  customLogoDataUrl?: string;
}

export interface ModuleMeta {
  id: ToggleableModuleId;
  labelEn: string;
  labelBn: string;
  category: 'Core' | 'Academic' | 'Growth' | 'Finance' | 'Governance' | 'Operations';
  descEn: string;
  descBn: string;
  monthlyPriceBdt: number;
  defaultEnabled: boolean;
}

export interface Student {
  id: string;
  roll: string;
  name: string;
  className: string;
  section: string;
  gender: 'Male' | 'Female';
  dob: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  address: string;
  bloodGroup: string;
  admittedDate: string;
  status: 'active' | 'inactive';
  extraTuitionBatches: string[];
  ecaClubIds: string[];
  monthlyFeeBdt: number;
  // BANBEIS Section 2 demographic & scholarship fields
  nameBn?: string;
  religion?: 'Islam' | 'Hindu' | 'Christian' | 'Buddhist' | 'Other';
  guardianOccupation?: string;
  group?: 'Humanities' | 'Science' | 'Business Studies' | 'General';
  specialNeeds?: string;
  ethnicGroup?: string;
  stipend?: boolean;
  meritScholarship?: boolean;
  repeater?: boolean;
  englishVersion?: boolean;
}

export interface AdmissionApplication {
  id: string;
  appNo: string;
  studentName: string;
  targetClass: string;
  gender: 'Male' | 'Female';
  dob: string;
  previousSchool: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  address: string;
  session: string;
  appliedDate: string;
  status: 'applied' | 'shortlisted' | 'viva' | 'approved' | 'enrolled' | 'rejected';
  admissionScore?: number;
  note?: string;
  assignedStudentId?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceRecord {
  id: string;
  date: string;
  className: string;
  section: string;
  studentId: string;
  status: AttendanceStatus;
  note?: string;
  markedBy: string;
  updatedAt: string;
}

export interface AttendanceAudit {
  id: string;
  recordId: string;
  studentName: string;
  date: string;
  fromStatus: AttendanceStatus;
  toStatus: AttendanceStatus;
  actor: string;
  reason: string;
  timestamp: string;
}

export interface RoutineItem {
  id: string;
  className: string;
  day: 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu';
  period: string;
  time: string;
  subject: string;
  teacher: string;
  room: string;
}

export interface ExtraTuitionBatch {
  id: string;
  name: string;
  subject: string;
  className: string;
  teacher: string;
  schedule: string;
  monthlyFeeBdt: number;
  enrolledStudentIds: string[];
}

export interface SyllabusTopic {
  id: string;
  className: string;
  subject: string;
  term: 'Terminal 1' | 'Terminal 2' | 'Final';
  topic: string;
  progressPct: number;
}

export type ExamType = 'class_test' | 'surprise_test' | 'terminal_1' | 'terminal_2' | 'terminal_3';

export interface Exam {
  id: string;
  title: string;
  type: ExamType;
  className: string;
  date: string;
  totalMarks: number;
  subjects: string[];
}

export interface ExamMark {
  id: string;
  examId: string;
  studentId: string;
  subject: string;
  marks: number;
}

export interface EcaClub {
  id: string;
  name: string;
  category: 'Sports' | 'Debate' | 'Science' | 'Cultural' | 'Scout' | 'Literature';
  mentor: string;
  schedule: string;
  memberIds: string[];
}

export interface EcaAchievement {
  id: string;
  clubId: string;
  studentId: string;
  eventTitle: string;
  position: string;
  points: number;
  date: string;
}

export interface CharacterTraits {
  honesty: number;
  discipline: number;
  respect: number;
  cleanliness: number;
  teamwork: number;
  leadership: number;
  punctuality: number;
  empathy: number;
}

export interface CharacterEvaluation {
  id: string;
  studentId: string;
  term: 'Terminal 1' | 'Terminal 2' | 'Final';
  date: string;
  traits: CharacterTraits;
  remarks: string;
  evaluatedBy: string;
}

export interface BehaviorLog {
  id: string;
  studentId: string;
  type: 'commendation' | 'guidance';
  title: string;
  detail: string;
  date: string;
  actor: string;
}

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  title: string;
  period: string;
  dueDate: string;
  amountBdt: number;
  discountBdt: number;
  paidBdt: number;
  status: 'unpaid' | 'partial' | 'paid' | 'void';
  category: 'tuition' | 'admission' | 'extra_tuition' | 'exam' | 'transport' | 'other';
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  invoiceId: string;
  studentId: string;
  amountBdt: number;
  method: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Rocket';
  referenceNo?: string;
  date: string;
  type: 'payment' | 'reversal';
  reversesId?: string;
  note?: string;
}

export interface LedgerEntry {
  id: string;
  entryNo: string;
  type: 'income' | 'expense';
  category: string;
  amountBdt: number;
  date: string;
  method: 'Cash' | 'bKash' | 'Nagad' | 'Bank';
  description: string;
  isReversal?: boolean;
  reversesId?: string;
}

export interface StaffMember {
  id: string;
  empId: string;
  name: string;
  role: string;
  department: string;
  phone: string;
  email: string;
  monthlySalaryBdt: number;
  status: 'active' | 'on_leave';
  joinedDate: string;
  lastPaidMonth: string;
  // BANBEIS Section 3 teaching & non-teaching HR fields
  nameBn?: string;
  nid?: string;
  dob?: string;
  gender?: 'Male' | 'Female';
  religion?: 'Islam' | 'Hindu' | 'Christian' | 'Buddhist' | 'Other';
  staffCategory?: 'Teaching' | 'Non-Teaching';
  designation?: string;
  subject?: string;
  highestDegree?: string;
  profDegree?: string;
  trained?: boolean;
  ntrcaRegistered?: boolean;
  ntrcaRecommended?: boolean;
  ntrcaRegNo?: string;
  indexNo?: string;
  employmentType?: 'Permanent' | 'Temporary' | 'Contractual';
  currentCondition?: 'Working' | 'Retired' | 'Resigned' | 'Transferred' | 'Deceased';
  mpoStatus?: 'MPO' | 'Non-MPO';
  mpoJoinedDate?: string;
  payrollEft?: boolean;
  salaryGrade?: string;
  tin?: string;
  inResearch?: boolean;
  academicAward?: boolean;
}

export interface NoticeItem {
  id: string;
  title: string;
  audience: 'All' | 'Guardians' | 'Teachers' | 'Students' | 'Committee';
  date: string;
  body: string;
  postedBy: string;
}

export interface LibraryBook {
  id: string;
  code: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
}

export interface BookLoan {
  id: string;
  bookId: string;
  studentId: string;
  issueDate: string;
  dueDate: string;
  returnedDate?: string;
}

export interface TransportRoute {
  id: string;
  routeName: string;
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  stops: string;
  monthlyFeeBdt: number;
  studentIds: string[];
}

export interface MonthlyFinancePoint {
  month: string;
  feeIncome: number;
  otherIncome: number;
  expense: number;
}

export interface BanbeisApprovedPostRow {
  id: string;
  designation: string;
  subject: string;
  staffCategory: 'Teaching' | 'Non-Teaching';
  approvedTotal: number;
  approvedMpo: number;
  approvedNonMpo: number;
  partTimeTotal: number;
  partTimeFemale: number;
}

export interface BanbeisBuildingRow {
  id: string;
  name: string;
  foundationFloors: number;
  constructedFloors: number;
  totalSqFt: number;
  builtYear: number;
  expandableUpward: boolean;
  ownership: 'Own' | 'Rented' | 'Both';
  structureType: 'Pucca' | 'Semi-Pucca' | 'Katcha';
  condition: 'New' | 'Old' | 'Dilapidated' | 'Abandoned';
  fundedBy: 'Ministry of Education' | 'Education Board' | 'EED' | 'Project' | 'NGO' | 'Local Govt' | 'Own';
}

export interface BanbeisLabRow {
  id: string;
  name: string;
  workingDesktops: number;
  workingLaptops: number;
  repairable: number;
  nonFunctional: number;
  estDate: string;
  dailyHours: number;
  dailyUsers: number;
}

export interface BanbeisBoardExamRow {
  examName: 'SSC' | 'SSC Voc';
  group: 'Humanities' | 'Science' | 'Business Studies' | 'Vocational';
  registeredTotal: number;
  registeredFemale: number;
  appearedTotal: number;
  appearedFemale: number;
  gpa5Total: number;
  gpa5Female: number;
  gpa4Total: number;
  gpa4Female: number;
  gpa35Total: number;
  gpa35Female: number;
  gpa3Total: number;
  gpa3Female: number;
  gpa2Total: number;
  gpa2Female: number;
  failTotal: number;
  failFemale: number;
}

export interface BanbeisSurveyData {
  lastSyncedAt: string;
  surveyDate: string;
  sec1: {
    nameBn: string;
    nameEnBlock: string;
    villageOrHolding: string;
    road: string;
    postOffice: string;
    postCode: string;
    unionOrCityCorp: string;
    cityCorpName: string;
    wardNo: string;
    mouza: string;
    upazila: string;
    district: string;
    division: string;
    altMobile: string;
    website: string;
    latitude: string;
    longitude: string;
    constituencyName: string;
    constituencyNo: string;
    institutionType: 'School' | 'College' | 'School & College';
    level: 'Lower Secondary' | 'Secondary';
    groups: Array<'Humanities' | 'Science' | 'Business Studies'>;
    hasTechnicalBranch: boolean;
    technicalBranchType: string;
    estDate: string;
    hasEnglishVersion: boolean;
    hasAttachedPrimary: boolean;
    hasJobPlacementCell: boolean;
    jobPlacementBeneficiaries: number;
    managementType: string;
    studentGenderType: 'Boys' | 'Girls' | 'Co-Ed Combined' | 'Co-Ed Separate';
    geoLocation: string;
    areaType: string;
    commQuality: 'Excellent' | 'Normal' | 'Remote';
    nearestSimilarKm: number;
    hasDoubleShift: boolean;
    hasOwnCampus: boolean;
    isMpo: boolean;
    mpoSecondaryDate: string;
    principalStatus: 'Appointed' | 'Acting';
    hasNightGuard: boolean;
    lowerSecRecognition: 'Recognized' | 'Permitted' | 'N/A';
    secRecognition: 'Recognized' | 'Permitted' | 'N/A';
    hist2023LowerSec: number;
    hist2024LowerSec: number;
    hist2025LowerSec: number;
    hist2023Sec: number;
    hist2024Sec: number;
    hist2025Sec: number;
    committeeType: 'Managing Committee' | 'Governing Body' | 'Adhoc Committee' | 'Executive Committee' | 'N/A';
    committeeApprovalDate: string;
    committeeExpiryDate: string;
    committeeTotal: number;
    committeeFemale: number;
    committeeMeetings2025: number;
    ptaMeetings2025: number;
    smcAgendas: string[];
    hasSexualHarassmentCommittee: boolean;
    shCommitteeTotal: number;
    shCommitteeFemale: number;
    shCommitteeApprovalDate: string;
    hasAntiBullyingCommittee: boolean;
    monthlyAntiBullyingSeminar: boolean;
    observesAntiBullyingDay: boolean;
    oldestBuildingYear: number;
    newestBuildingYear: number;
    newestBuildingSource: 'Govt' | 'Project' | 'Own' | 'NGO' | 'Individual';
    newestBuildingSqFt: number;
    totalRooms: number;
    buildings: BanbeisBuildingRow[];
    landOwnDecimal: number;
    landOtherDecimal: number;
    landPlaygroundDecimal: number;
    landBuildingDecimal: number;
    landGardenDecimal: number;
    hasShaheedMinar: boolean;
  };
  sec2: {
    hasSpecialNeedsFacility: boolean;
    specialNeedsFacilities: string[];
    hasRamp: boolean;
    historicalYear2025Result: Array<{
      className: string;
      group: string;
      appearedTotal: number;
      appearedFemale: number;
      passedTotal: number;
      passedFemale: number;
      failedTotal: number;
      failedFemale: number;
    }>;
    boardResults2025: BanbeisBoardExamRow[];
    juniorScholarshipAppearedTotal: number;
    juniorScholarshipAppearedFemale: number;
    juniorScholarshipTalentpoolTotal: number;
    juniorScholarshipTalentpoolFemale: number;
    juniorScholarshipGeneralTotal: number;
    juniorScholarshipGeneralFemale: number;
    openUniversityEnabled: boolean;
  };
  sec3: {
    approvedPosts: BanbeisApprovedPostRow[];
    englishTeachersCount: number;
    englishTeachersFemale: number;
    mathTeachersCount: number;
    mathTeachersFemale: number;
    teachersWithSpecialNeedsTraining: number;
    teachersWithInclusiveEdTraining: number;
    teachersRetired2526: number;
    teachersRetiring2627: number;
    trainingNeeds: string[];
    teacherAwardsNote: string;
  };
  sec4: {
    hasComputerLab: boolean;
    labs: BanbeisLabRow[];
    hasIctdLab: boolean;
    ictdLabComputers: number;
    hasIlc: boolean;
    hasMultimediaClassroom: boolean;
    multimediaRoomsCount: number;
    multimediaCapableTeachersTotal: number;
    multimediaCapableTeachersFemale: number;
    dailyMultimediaClasses: number;
    multimediaDashboardEntry: boolean;
    projectorsCount: number;
    teachesIct: boolean;
    hasNtrcaIctTeacher: boolean;
    teacherPortalMembersTotal: number;
    teacherPortalMembersFemale: number;
    usesDigitalHajira: boolean;
    digitalHajiraFor: 'Students' | 'Staff' | 'Both';
    hasCctv: boolean;
    cctvCount: number;
    hasInternet: boolean;
    internetType: 'Broadband' | 'Modem';
    bandwidthMbps: number;
    hasWifi: boolean;
    usesComputerForTeaching: boolean;
    usesInternetForTeaching: boolean;
    internetTeachingUser: 'Students' | 'Teachers' | 'Both';
    teachesComputerBasicCourse: boolean;
    hasElectricity: boolean;
    hasSolarPanel: boolean;
    solarFans: number;
    solarLights: number;
    hasBoundaryWall: boolean;
    boundaryCondition: 'Complete' | 'Partial';
    hasFlagStand: boolean;
    hasSatataStore: boolean;
    hasDayCare: boolean;
    hasSafeDrinkingWater: boolean;
    waterSources: string[];
    arsenicTested: boolean;
    arsenicSafe: boolean;
    eColiTested: boolean;
    eColiSafe: boolean;
    hasWaterPurifier: boolean;
    hasToilets: boolean;
    usableToiletsTotal: number;
    unusableToiletsTotal: number;
    separateGirlsToilets: number;
    hasMenstrualHygiene: boolean;
    separateBoysToilets: number;
    teacherToilets: number;
    specialNeedsToilet: boolean;
    cleanToilets: boolean;
    hasSoapHandwash: boolean;
    hasWashBlock: boolean;
    washBlockCount: number;
    runningWaterFromTank: boolean;
    toiletContainment: 'Sewerage' | 'Septic Tank' | 'Single Pit' | 'Twin Pit' | 'Open Drain';
    septicEmptyingFreq: 'Once a year' | 'Every 2 years' | 'Over 2 years' | 'Never';
    hasSanitationBudget: boolean;
    librarySeparateBuilding: boolean;
    libraryRoom: boolean;
    libraryTextbooksCount: number;
    libraryReferenceCount: number;
    libraryIssuesBooks: boolean;
    libraryCatalogComputerized: boolean;
    hasLibrarian: boolean;
    hasLanguageClub: boolean;
    languageClubLanguages: string[];
    hasThirdLanguage: boolean;
    thirdLanguageName: string;
    makesLessonPlan: boolean;
    makesCreativeQuestions: boolean;
    avgWeeklyClassesPerTeacher: number;
    takesExtraClasses: boolean;
    periodDurationMinutes: number;
    weeklyScienceLabHours: number;
    curriculumOpinion: 'Adequate' | 'Excessive' | 'Insufficient';
    usesTeacherDiary: boolean;
    regularAssemblyAndAnthem: boolean;
    lastYearWorkingDays: number;
    antiDrugActivity: boolean;
    antiTerrorActivity: boolean;
    childMarriagePrevention: boolean;
    roadSafetyActivity: boolean;
    shuddhacharActivity: boolean;
    innovationActivity: boolean;
    ethicsClassDiscussion: boolean;
    annualTreePlantation: boolean;
    coCurricularActive: boolean;
    coCurricularItems: string[];
    teachingAidUse: 'Yes' | 'No' | 'Partial';
    lifeSkillHivSexualityEd: boolean;
    oneChildOneTreeSpace: boolean;
    oneChildOneTreePlanted2025: boolean;
    internalAuditYearly: boolean;
    diaAuditCompleted: boolean;
    diaAuditYear: string;
    auditObjection: boolean;
    hasCourtCases: boolean;
    observesNationalDays: boolean;
    keepsNewspapers: boolean;
    dailyNewspapersCount: number;
    isPublicExamCenter: boolean;
    hasUniform: boolean;
    hasStudentIdCard: boolean;
    hasTenDayAbsentStudents: boolean;
    hasAcademicCalendar: boolean;
    observesGuardianDay: boolean;
    hasSmcPtaRegister: boolean;
    communityScoutCount: number;
    communityGirlGuideCount: number;
    communityRedCrescentCount: number;
    communityStudentCabinetCount: number;
    communitySeparateBankAcc: boolean;
    scoutSeparateBankAcc: boolean;
    scoutTroopMeeting: boolean;
    usedAsDisasterShelter: boolean;
    recordStorageMode: 'Manual/Hardcopy' | 'Digital/Software' | 'Both';
    isDisasterProneArea: boolean;
    hazards2024: string[];
    unrecoveredDamages: string[];
    disasterPreparednessSteps: string[];
    disasterRiskReportStatus: string;
  };
}

export interface SchoolState {
  branding: SchoolBranding;
  enabledModules: Record<ToggleableModuleId, boolean>;
  activeRole: UserRole;
  activeGuardianStudentId: string;
  students: Student[];
  admissions: AdmissionApplication[];
  attendance: AttendanceRecord[];
  attendanceAudit: AttendanceAudit[];
  routine: RoutineItem[];
  extraTuitions: ExtraTuitionBatch[];
  syllabus: SyllabusTopic[];
  exams: Exam[];
  examMarks: ExamMark[];
  ecaClubs: EcaClub[];
  ecaAchievements: EcaAchievement[];
  characterEvaluations: CharacterEvaluation[];
  behaviorLogs: BehaviorLog[];
  invoices: FeeInvoice[];
  payments: FeePayment[];
  ledger: LedgerEntry[];
  staff: StaffMember[];
  notices: NoticeItem[];
  books: LibraryBook[];
  bookLoans: BookLoan[];
  transportRoutes: TransportRoute[];
  historicalFinance: MonthlyFinancePoint[];
  banbeis: BanbeisSurveyData;
}
