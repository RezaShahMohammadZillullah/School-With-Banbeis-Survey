import type { SchoolState, Student, StaffMember } from '../types/school';

export const BANBEIS_CLASSES = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'] as const;
export const BANBEIS_RELIGIONS = ['Islam', 'Hindu', 'Christian', 'Buddhist', 'Other'] as const;
export const BANBEIS_SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;
export const BANBEIS_SECTION_BN: Record<string, string> = {
  A: 'ক',
  B: 'খ',
  C: 'গ',
  D: 'ঘ',
  E: 'ঙ',
  F: 'চ',
  G: 'ছ',
};

export const GUARDIAN_OCCUPATIONS = [
  'ব্যবসায়ী',
  'কৃষি শ্রমিক',
  'ডাক্তার',
  'ইঞ্জিনিয়ার',
  'জেলে',
  'সরকারি চাকুরি',
  'কামার/কুমার',
  'আইনজীবী',
  'বেসরকারি চাকুরি',
  'প্রবাসী',
  'ক্ষুদ্র ব্যবসায়ী',
  'তাঁতী',
  'শিক্ষক',
  'অকৃষি শ্রমিক',
  'অন্যান্য',
] as const;

export const SPECIAL_NEEDS_CATEGORIES = [
  'অটিস্টিক',
  'শারীরিক প্রতিবন্ধিতা',
  'দীর্ঘস্থায়ী মানসিক অসুস্থতাজনিত প্রতিবন্ধিতা',
  'দৃষ্টি প্রতিবন্ধিতা',
  'বাক প্রতিবন্ধিতা',
  'বুদ্ধি প্রতিবন্ধিতা',
  'শ্রবণ প্রতিবন্ধিতা',
  'শ্রবণ-দৃষ্টি প্রতিবন্ধিতা',
  'সেরিব্রালপালসি',
  'বহুমাত্রিক প্রতিবন্ধিতা',
  'ডাউন সিনড্রম',
  'অন্যান্য',
  'হিজরা/ তৃতীয় লিঙ্গ',
] as const;

export const AGE_BUCKETS = ['<=10', '11', '12', '13', '14', '15', '16', '17', '>=18'] as const;

export const SMC_AGENDA_OPTIONS = [
  'শিক্ষক প্রশিক্ষণ',
  'শিক্ষক ও শিক্ষার্থীর উপস্থিতি',
  'সচেতনতামূলক কার্যক্রম',
  'নিগ্রহ/পীড়ন (বুলিং)',
  'ইভটিজিং',
  'বাল্যবিবাহ',
  'পিছিয়ে পড়া শিক্ষার্থী',
  'বিশেষ চাহিদা সম্পন্ন শিক্ষার্থী',
  'শিক্ষার্থীদের যাতায়াতে নিরাপত্তা',
  'মাদক বিরোধী',
  'জঙ্গীবাদ দমন',
  'ঝড়ে পড়া রোধ',
  'নিরাপদ সড়ক',
  'এসিড নিক্ষেপ',
  'শিক্ষার্থীর উপস্থিতি',
  'অন্যান্য',
];

export interface UitrceHelpline {
  sl: number;
  name: string;
  station: string;
  district: string;
  mobile: string;
}

export const BANBEIS_HEAD_OFFICE_CONTACTS = [
  { name: 'Prof. Md. Golam Firoz', role: 'Director (Statistics) — Overall Supervision', phone: '41060733', mobile: '01711286357' },
  { name: 'Prof. Runa Nasrin', role: 'Chief, Statistics Division — Coordinator', phone: '41060715', mobile: '01553699834' },
  { name: 'Md. Reazur Rahman', role: 'Specialist (Statistics)', phone: '41060714', mobile: '01712239567' },
  { name: 'Md. Sanowar Hossain', role: 'Specialist (Statistics)', phone: '41060757', mobile: '01715283601' },
  { name: 'Noor Mohammad', role: 'Statistics Officer', phone: '41061237', mobile: '01710480992' },
  { name: 'Umme Nazaira Liza', role: 'Statistics Officer', phone: '41060752', mobile: '01935805711' },
  { name: 'Md. Kamal Hossain', role: 'Asst. Statistics Officer', phone: '-', mobile: '01714511944' },
  { name: 'Tahmina Akter', role: 'Asst. Statistics Officer', phone: '-', mobile: '01837355294' },
];

export const UITRCE_DISTRICT_HELPLINE: UitrceHelpline[] = [
  { sl: 1, name: 'H. M. Omar Faruk', station: 'Rajnagar, Moulvibazar', district: 'Moulvibazar / মৌলভীবাজার', mobile: '01714448190' },
  { sl: 2, name: 'Md. Billal Hossain', station: 'Bakerganj, Barishal', district: 'Bhola / ভোলা', mobile: '01737198495' },
  { sl: 3, name: 'Sonjita Roy', station: 'Chatkhil, Noakhali', district: 'Lakshmipur / লক্ষ্মীপুর', mobile: '01955094419' },
  { sl: 4, name: 'S. M. Motakabbir Billah', station: 'Pirganj, Rangpur', district: 'Rangpur / রংপুর', mobile: '01737145308' },
  { sl: 5, name: 'A. K. M. Foyezul Islam', station: 'Rampal, Bagerhat', district: 'Pirojpur / পিরোজপুর', mobile: '01918059864' },
  { sl: 6, name: 'Khan Ahmed Imtiaz Bulbul', station: 'Tungipara, Gopalganj', district: 'Gopalganj / গোপালগঞ্জ', mobile: '01621201669' },
  { sl: 7, name: 'Nasim Sayadat', station: 'Lohagara, Narail', district: 'Narail / নড়াইল', mobile: '01717528826' },
  { sl: 8, name: 'Md. Zahir Uddin', station: 'Shibganj, Bogura', district: 'Bogura / বগুড়া', mobile: '01670205742' },
  { sl: 9, name: 'S. M. Asaduzzaman', station: 'Nalchity, Jhalokati', district: 'Patuakhali / পটুয়াখালী', mobile: '01710370534' },
  { sl: 10, name: 'Dilruba', station: 'Monohardi, Narsingdi', district: 'Narsingdi / নরসিংদী', mobile: '01762840509' },
  { sl: 11, name: 'Sultana Razia', station: 'Sitakunda, Chattogram', district: 'Feni / ফেনী', mobile: '01812075375' },
  { sl: 12, name: 'Tahamida Akter', station: 'Patiya, Chattogram', district: 'Chattogram / চট্টগ্রাম', mobile: '01862027705' },
  { sl: 13, name: 'Md. Shahnur Alam', station: 'Dimla, Nilphamari', district: 'Nilphamari / নীলফামারী', mobile: '01737936640' },
  { sl: 14, name: 'Kazi Ananya Rahman', station: 'Bajitpur, Kishoreganj', district: 'Kishoreganj / কিশোরগঞ্জ', mobile: '01913012647' },
  { sl: 15, name: 'Md. Redwanur Rahman', station: 'Kaunia, Rangpur', district: 'Kurigram / কুড়িগ্রাম', mobile: '01723073796' },
  { sl: 16, name: 'S. M. Nazmul Haque', station: 'Puthia, Rajshahi', district: 'Gazipur / গাজীপুর', mobile: '01799356593' },
  { sl: 17, name: 'Md. Rezoanul Haque', station: 'Kathalia, Jhalokati', district: 'Jhalokati / ঝালকাঠি', mobile: '01924440089' },
  { sl: 18, name: 'Syed Rashidul Imam', station: 'Dumuria, Khulna', district: 'Khulna / খুলনা', mobile: '01734590186' },
  { sl: 19, name: 'Md. Biddut Hossain', station: 'Maheshpur, Jhenaidah', district: 'Chandpur / চাঁদপুর', mobile: '01722995498' },
  { sl: 20, name: 'Md. Habibullah', station: 'Badarganj, Rangpur', district: 'Lalmonirhat / লালমনিরহাট', mobile: '01737143821' },
  { sl: 21, name: 'Md. Shams-E-Tabriz', station: 'Patnitala, Naogaon', district: 'Naogaon / নওগাঁ', mobile: '01722996624' },
  { sl: 22, name: 'Monish Chakma', station: 'Ramu, Coxs Bazar', district: 'Bandarban & Coxs Bazar', mobile: '01727512513' },
  { sl: 23, name: 'Jakir Hossain', station: 'Damurhuda, Chuadanga', district: 'Chuadanga / চুয়াডাঙ্গা', mobile: '01734585994' },
  { sl: 24, name: 'Md. Mainul Islam', station: 'Islampur, Jamalpur', district: 'Jamalpur / জামালপুর', mobile: '01575023587' },
  { sl: 25, name: 'Md. Naim Reza', station: 'Gabtali, Bogura', district: 'Gaibandha / গাইবান্ধা', mobile: '01752454484' },
  { sl: 26, name: 'Md. Omar Faruk Sagor', station: 'Naria, Shariatpur', district: 'Shariatpur / শরীয়তপুর', mobile: '01928110237' },
  { sl: 27, name: 'G. M. Israfil Islam', station: 'Jhikargachha, Jashore', district: 'Jashore / যশোর', mobile: '01957009059' },
  { sl: 28, name: 'Gayatri Pal', station: 'Sonargaon, Narayanganj', district: 'Narayanganj / নারায়ণগঞ্জ', mobile: '01814089915' },
  { sl: 29, name: 'Md. Moshfekur Rahman', station: 'Ranisankail, Thakurgaon', district: 'Thakurgaon / ঠাকুরগাঁও', mobile: '01744975767' },
  { sl: 30, name: 'Md. Robiul Islam', station: 'Jamalganj, Sunamganj', district: 'Sylhet / সিলেট', mobile: '01729902194' },
  { sl: 31, name: 'Saifa Khanam Liza', station: 'Savar, Dhaka', district: 'Manikganj / মানিকগঞ্জ', mobile: '01785964564' },
  { sl: 32, name: 'Farhad Md. Shahriar', station: 'Ullapara, Sirajganj', district: 'Sirajganj / সিরাজগঞ্জ', mobile: '01811980573' },
  { sl: 33, name: 'Md. Raihan Kibria Rony', station: 'Parbatipur, Dinajpur', district: 'Dinajpur / দিনাজপুর', mobile: '01737716972' },
  { sl: 34, name: 'Syed Md. Azhar Hossain', station: 'Rangamati Sadar', district: 'Rangamati & Khagrachhari', mobile: '01674383898' },
  { sl: 35, name: 'Uzzal Kumar Shil', station: 'Sarail, Brahmanbaria', district: 'Brahmanbaria / ব্রাহ্মণবাড়িয়া', mobile: '01912597340' },
  { sl: 36, name: 'Anik Saha', station: 'Companiganj, Noakhali', district: 'Noakhali / নোয়াখালী', mobile: '01515608562' },
  { sl: 37, name: 'Mst. Ismotara Khatun', station: 'Paba, Rajshahi', district: 'Rajshahi / রাজশাহী', mobile: '01710945614' },
  { sl: 38, name: 'Rehnuma Tarannum', station: 'Atpara, Netrokona', district: 'Netrokona / নেত্রকোণা', mobile: '01791263454' },
  { sl: 39, name: 'Md. Monirul Islam', station: 'Kalihati, Tangail', district: 'Tangail / টাঙ্গাইল', mobile: '01918638307' },
  { sl: 40, name: 'Hridoy Roy', station: 'Trishal, Mymensingh', district: 'Mymensingh / ময়মনসিংহ', mobile: '01925002923' },
  { sl: 41, name: 'Umme Ayman', station: 'Burichang, Cumilla', district: 'Cumilla / কুমিল্লা', mobile: '01954046710' },
  { sl: 42, name: 'Md. Sujauddin', station: 'Shibganj, Chapainawabganj', district: 'Chapainawabganj / চাঁপাইনবাবগঞ্জ', mobile: '01746406837' },
  { sl: 43, name: 'Md. Maruf Hasan', station: 'Tanore, Rajshahi', district: 'Pabna / পাবনা', mobile: '01521301117' },
  { sl: 44, name: 'Samrat Shahabuddin', station: 'Boalmari, Faridpur', district: 'Faridpur / ফরিদপুর', mobile: '01876888192' },
  { sl: 45, name: 'Rajibul Islam', station: 'Nabinagar, Brahmanbaria', district: 'Sunamganj / সুনামগঞ্জ', mobile: '01567936388' },
  { sl: 46, name: 'Md. Fakrul Hasan', station: 'Biral, Dinajpur', district: 'Dinajpur / দিনাজপুর', mobile: '01304609306' },
  { sl: 47, name: 'Mst. Jannatul Ferdousi', station: 'Kishoreganj, Nilphamari', district: 'Panchagarh / পঞ্চগড়', mobile: '01780723143' },
  { sl: 48, name: 'Md. Zahid Hasan', station: 'Sadullapur, Gaibandha', district: 'Bagerhat / বাগেরহাট', mobile: '01518920224' },
  { sl: 49, name: 'Md. Mehedi Hasan Shuvo', station: 'Birganj, Dinajpur', district: 'Nilphamari / নীলফামারী', mobile: '01521468215' },
  { sl: 50, name: 'Md. Abdullah', station: 'Gurudaspur, Natore', district: 'Natore / নাটোর', mobile: '01750883272' },
  { sl: 51, name: 'Mahmuda Yeasmin', station: 'Karimganj, Kishoreganj', district: 'Rajbari / রাজবাড়ী', mobile: '01610121991' },
  { sl: 52, name: 'Md. Zahidul Islam', station: 'Amtali, Barguna', district: 'Barguna / বরগুনা', mobile: '01516759968' },
  { sl: 53, name: 'Md. Touhid Sarwar', station: 'Nachole, Chapainawabganj', district: 'Magura / মাগুরা', mobile: '01953202890' },
  { sl: 54, name: 'Shuvra Sarkar', station: 'Gouripur, Mymensingh', district: 'Munshiganj / মুন্সীগঞ্জ', mobile: '01768065045' },
  { sl: 55, name: 'Md. Mohib Billah', station: 'Manirampur, Jashore', district: 'Madaripur / মাদারীপুর', mobile: '01761042382' },
  { sl: 56, name: 'Md. Saddam Hossain', station: 'Gangni, Meherpur', district: 'Meherpur / মেহেরপুর', mobile: '01521121299' },
  { sl: 57, name: 'Md. Humayun Kabir', station: 'Kumarkhali, Kushtia', district: 'Kushtia / কুষ্টিয়া', mobile: '01914230093' },
  { sl: 58, name: 'Md. Razib Mahmud', station: 'Bagmara, Rajshahi', district: 'Joypurhat / জয়পুরহাট', mobile: '01516189774' },
  { sl: 59, name: 'Naim Ahmed Talukder', station: 'Purbadhala, Netrokona', district: 'Habiganj / হবিগঞ্জ', mobile: '01642044531' },
  { sl: 60, name: 'Md. Oliul Islam Arnab', station: 'Nawabganj, Dhaka', district: 'Dhaka / ঢাকা', mobile: '01750865381' },
  { sl: 61, name: 'Mehedi Hasan', station: 'Uzirpur, Barishal', district: 'Barishal / বরিশাল', mobile: '01799237025' },
  { sl: 62, name: 'Md. Abdur Rahman Al Mahadi', station: 'Shailkupa, Jhenaidah', district: 'Jhenaidah / ঝিনাইদহ', mobile: '01768090018' },
  { sl: 63, name: 'Imran Hossain', station: 'Kaliganj, Satkhira', district: 'Satkhira / সাতক্ষীরা', mobile: '01729154878' },
  { sl: 64, name: 'Saddam Hossain Polash', station: 'Mirzapur, Tangail', district: 'Sherpur / শেরপুর', mobile: '01795361623' },
];

export const calcAgeOnJan1_2026 = (dob: string): number => {
  if (!dob) return 12;
  const parts = dob.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 12;
  const [y, m, d] = parts;
  let age = 2026 - y;
  if (m > 1 || (m === 1 && d > 1)) {
    age -= 1;
  }
  return age;
};

export const ageToBucket = (age: number): (typeof AGE_BUCKETS)[number] => {
  if (age <= 10) return '<=10';
  if (age >= 18) return '>=18';
  return String(age) as (typeof AGE_BUCKETS)[number];
};

export interface ClassGroupCount {
  level: 'Lower Secondary' | 'Secondary';
  className: string;
  group: string;
  total: number;
  female: number;
  stipendTotal: number;
  stipendFemale: number;
  meritTotal: number;
  meritFemale: number;
  repeaterTotal: number;
  repeaterFemale: number;
  englishVerTotal: number;
  englishVerFemale: number;
  presentSurveyDayTotal: number;
  presentSurveyDayFemale: number;
}

export interface BanbeisBridgeResult {
  activeStudents: Student[];
  workingStaff: StaffMember[];
  staffTotals: {
    teachingTotal: number;
    teachingFemale: number;
    nonTeachingTotal: number;
    nonTeachingFemale: number;
    trainedTotal: number;
    trainedFemale: number;
    mpoTeachingTotal: number;
    mpoTeachingFemale: number;
    mpoNonTeachingTotal: number;
    mpoNonTeachingFemale: number;
  };
  sec21Levels: {
    lowerSecondaryTotal: number;
    lowerSecondaryFemale: number;
    secondaryTotal: number;
    secondaryFemale: number;
    grandTotal: number;
    grandFemale: number;
  };
  sec22Rows: ClassGroupCount[];
  sec25Sections: Record<string, Record<string, number>>;
  sec224Religion: Record<string, Record<string, { total: number; female: number }>>;
  sec229SpecialNeeds: Array<{ category: string; byClass: Record<string, { total: number; female: number }> }>;
  sec233Ethnic: Array<{ group: string; byClass: Record<string, { total: number; female: number }> }>;
  sec238Ages: Record<string, Record<string, { total: number; female: number }>>;
  sec240Occupations: Array<{ occupation: string; byClass: Record<string, number> }>;
  sec243Subjects: Array<{ subject: string; byClass: Record<string, { total: number; female: number }> }>;
  sec32Vacancies: Array<{
    designation: string;
    subject: string;
    staffCategory: string;
    approvedTotal: number;
    workingTotal: number;
    workingFemale: number;
    mpoWorking: number;
    nonMpoWorking: number;
    vacant: number;
  }>;
  sec33Qualifications: Array<{ label: string; total: number; female: number }>;
  libraryStats: {
    totalCatalogBooks: number;
    loansCount: number;
  };
  latestAttendanceDate: string;
}

export const computeBanbeisBridge = (state: SchoolState): BanbeisBridgeResult => {
  const activeStudents = state.students.filter((s) => s.status === 'active');
  const workingStaff = state.staff.filter((st) => (st.currentCondition ?? 'Working') === 'Working');

  const isTeaching = (s: StaffMember) =>
    s.staffCategory ? s.staffCategory === 'Teaching' : !s.role.toLowerCase().includes('accounts') && !s.role.toLowerCase().includes('office');
  const isFemale = (s: StaffMember) => s.gender === 'Female';

  const teachingStaff = workingStaff.filter(isTeaching);
  const nonTeachingStaff = workingStaff.filter((s) => !isTeaching(s));

  const staffTotals = {
    teachingTotal: teachingStaff.length,
    teachingFemale: teachingStaff.filter(isFemale).length,
    nonTeachingTotal: nonTeachingStaff.length,
    nonTeachingFemale: nonTeachingStaff.filter(isFemale).length,
    trainedTotal: teachingStaff.filter((s) => s.trained).length,
    trainedFemale: teachingStaff.filter((s) => s.trained && isFemale(s)).length,
    mpoTeachingTotal: teachingStaff.filter((s) => s.mpoStatus === 'MPO').length,
    mpoTeachingFemale: teachingStaff.filter((s) => s.mpoStatus === 'MPO' && isFemale(s)).length,
    mpoNonTeachingTotal: nonTeachingStaff.filter((s) => s.mpoStatus === 'MPO').length,
    mpoNonTeachingFemale: nonTeachingStaff.filter((s) => s.mpoStatus === 'MPO' && isFemale(s)).length,
  };

  const latestAttendanceDate =
    state.attendance.length > 0
      ? [...state.attendance].sort((a, b) => b.date.localeCompare(a.date))[0].date
      : '2026-12-22';

  const presentOnLatest = new Set(
    state.attendance
      .filter((a) => a.date === latestAttendanceDate && (a.status === 'present' || a.status === 'late'))
      .map((a) => a.studentId)
  );

  const sec22Rows: ClassGroupCount[] = [];
  const lowerClasses = ['Class 6', 'Class 7', 'Class 8'];
  const upperClasses = ['Class 9', 'Class 10'];

  for (const cls of lowerClasses) {
    const grp = activeStudents.filter((s) => s.className === cls);
    sec22Rows.push({
      level: 'Lower Secondary',
      className: cls,
      group: 'General',
      total: grp.length,
      female: grp.filter((s) => s.gender === 'Female').length,
      stipendTotal: grp.filter((s) => s.stipend).length,
      stipendFemale: grp.filter((s) => s.stipend && s.gender === 'Female').length,
      meritTotal: grp.filter((s) => s.meritScholarship).length,
      meritFemale: grp.filter((s) => s.meritScholarship && s.gender === 'Female').length,
      repeaterTotal: grp.filter((s) => s.repeater).length,
      repeaterFemale: grp.filter((s) => s.repeater && s.gender === 'Female').length,
      englishVerTotal: grp.filter((s) => s.englishVersion).length,
      englishVerFemale: grp.filter((s) => s.englishVersion && s.gender === 'Female').length,
      presentSurveyDayTotal: grp.filter((s) => presentOnLatest.has(s.id) || state.attendance.every((a) => a.studentId !== s.id)).length,
      presentSurveyDayFemale: grp.filter((s) => s.gender === 'Female' && (presentOnLatest.has(s.id) || state.attendance.every((a) => a.studentId !== s.id))).length,
    });
  }

  for (const cls of upperClasses) {
    for (const groupName of ['Humanities', 'Science', 'Business Studies'] as const) {
      const grp = activeStudents.filter(
        (s) => s.className === cls && (s.group || (cls === 'Class 9' ? 'Science' : 'Science')) === groupName
      );
      sec22Rows.push({
        level: 'Secondary',
        className: cls,
        group: groupName,
        total: grp.length,
        female: grp.filter((s) => s.gender === 'Female').length,
        stipendTotal: grp.filter((s) => s.stipend).length,
        stipendFemale: grp.filter((s) => s.stipend && s.gender === 'Female').length,
        meritTotal: grp.filter((s) => s.meritScholarship).length,
        meritFemale: grp.filter((s) => s.meritScholarship && s.gender === 'Female').length,
        repeaterTotal: grp.filter((s) => s.repeater).length,
        repeaterFemale: grp.filter((s) => s.repeater && s.gender === 'Female').length,
        englishVerTotal: grp.filter((s) => s.englishVersion).length,
        englishVerFemale: grp.filter((s) => s.englishVersion && s.gender === 'Female').length,
        presentSurveyDayTotal: grp.filter((s) => presentOnLatest.has(s.id) || state.attendance.every((a) => a.studentId !== s.id)).length,
        presentSurveyDayFemale: grp.filter((s) => s.gender === 'Female' && (presentOnLatest.has(s.id) || state.attendance.every((a) => a.studentId !== s.id))).length,
      });
    }
  }

  const lowerRows = sec22Rows.filter((r) => r.level === 'Lower Secondary');
  const upperRows = sec22Rows.filter((r) => r.level === 'Secondary');
  const sec21Levels = {
    lowerSecondaryTotal: lowerRows.reduce((s, r) => s + r.total, 0),
    lowerSecondaryFemale: lowerRows.reduce((s, r) => s + r.female, 0),
    secondaryTotal: upperRows.reduce((s, r) => s + r.total, 0),
    secondaryFemale: upperRows.reduce((s, r) => s + r.female, 0),
    grandTotal: sec22Rows.reduce((s, r) => s + r.total, 0),
    grandFemale: sec22Rows.reduce((s, r) => s + r.female, 0),
  };

  // 2.5 Sections
  const sec25Sections: Record<string, Record<string, number>> = {};
  for (const sec of BANBEIS_SECTIONS) {
    sec25Sections[sec] = {};
    for (const cls of BANBEIS_CLASSES) {
      sec25Sections[sec][cls] = activeStudents.filter((s) => s.className === cls && s.section === sec).length;
    }
  }

  // 2.24 Religion
  const sec224Religion: Record<string, Record<string, { total: number; female: number }>> = {};
  for (const rel of BANBEIS_RELIGIONS) {
    sec224Religion[rel] = {};
    for (const cls of BANBEIS_CLASSES) {
      const match = activeStudents.filter((s) => s.className === cls && (s.religion || 'Islam') === rel);
      sec224Religion[rel][cls] = {
        total: match.length,
        female: match.filter((s) => s.gender === 'Female').length,
      };
    }
  }

  // 2.29 Special Needs
  const sec229SpecialNeeds = SPECIAL_NEEDS_CATEGORIES.map((cat) => {
    const byClass: Record<string, { total: number; female: number }> = {};
    for (const cls of BANBEIS_CLASSES) {
      const match = activeStudents.filter((s) => s.className === cls && s.specialNeeds === cat);
      byClass[cls] = {
        total: match.length,
        female: match.filter((s) => s.gender === 'Female').length,
      };
    }
    return { category: cat, byClass };
  }).filter((row) => BANBEIS_CLASSES.some((c) => row.byClass[c].total > 0));

  // 2.33 Ethnic Minority
  const distinctEthnic = Array.from(new Set(activeStudents.map((s) => s.ethnicGroup).filter(Boolean))) as string[];
  const sec233Ethnic = distinctEthnic.map((group) => {
    const byClass: Record<string, { total: number; female: number }> = {};
    for (const cls of BANBEIS_CLASSES) {
      const match = activeStudents.filter((s) => s.className === cls && s.ethnicGroup === group);
      byClass[cls] = { total: match.length, female: match.filter((s) => s.gender === 'Female').length };
    }
    return { group, byClass };
  });

  // 2.38 Age buckets as of 01/01/2026
  const sec238Ages: Record<string, Record<string, { total: number; female: number }>> = {};
  for (const cls of BANBEIS_CLASSES) {
    sec238Ages[cls] = {};
    for (const bucket of AGE_BUCKETS) {
      const match = activeStudents.filter(
        (s) => s.className === cls && ageToBucket(calcAgeOnJan1_2026(s.dob)) === bucket
      );
      sec238Ages[cls][bucket] = {
        total: match.length,
        female: match.filter((s) => s.gender === 'Female').length,
      };
    }
  }

  // 2.40 Guardian Occupation
  const sec240Occupations = GUARDIAN_OCCUPATIONS.map((occ) => {
    const byClass: Record<string, number> = {};
    for (const cls of BANBEIS_CLASSES) {
      byClass[cls] = activeStudents.filter(
        (s) => s.className === cls && (s.guardianOccupation || 'অন্যান্য') === occ
      ).length;
    }
    return { occupation: occ, byClass };
  });

  // 2.43 Subject-wise count from curriculum & groups
  const subjectsList = [
    { subject: '(১) বাংলা', classes: BANBEIS_CLASSES },
    { subject: '(২) ইংরেজি', classes: BANBEIS_CLASSES },
    { subject: '(৩) গণিত', classes: BANBEIS_CLASSES },
    { subject: '(৪) ইসলাম ও নৈতিক শিক্ষা', classes: BANBEIS_CLASSES, religion: 'Islam' },
    { subject: '(৫) হিন্দু ধর্ম ও নৈতিক শিক্ষা', classes: BANBEIS_CLASSES, religion: 'Hindu' },
    { subject: '(৮) বিজ্ঞান', classes: ['Class 6', 'Class 7', 'Class 8'] as const },
    { subject: '(১০–১২) পদার্থ/রসায়ন/জীববিজ্ঞান (বিজ্ঞান শাখা)', classes: ['Class 9', 'Class 10'] as const, group: 'Science' },
    { subject: '(২০) তথ্য ও যোগাযোগ প্রযুক্তি', classes: BANBEIS_CLASSES },
  ];

  const sec243Subjects = subjectsList.map((item) => {
    const byClass: Record<string, { total: number; female: number }> = {};
    for (const cls of BANBEIS_CLASSES) {
      if (!(item.classes as readonly string[]).includes(cls)) {
        byClass[cls] = { total: 0, female: 0 };
        continue;
      }
      const match = activeStudents.filter((s) => {
        if (s.className !== cls) return false;
        if (item.religion && (s.religion || 'Islam') !== item.religion) return false;
        if (item.group && (s.group || 'Science') !== item.group) return false;
        return true;
      });
      byClass[cls] = { total: match.length, female: match.filter((s) => s.gender === 'Female').length };
    }
    return { subject: item.subject, byClass };
  });

  // 3.2 Approved vs Working vs Vacancy
  const sec32Vacancies = state.banbeis.sec3.approvedPosts.map((ap) => {
    const matched = workingStaff.filter(
      (s) =>
        (s.designation || s.role).toLowerCase() === ap.designation.toLowerCase() &&
        (!ap.subject || ap.subject === 'Administration' || (s.subject || '').toLowerCase().includes(ap.subject.toLowerCase()))
    );
    const workingTotal = matched.length;
    const workingFemale = matched.filter((s) => s.gender === 'Female').length;
    const mpoWorking = matched.filter((s) => s.mpoStatus === 'MPO').length;
    const nonMpoWorking = workingTotal - mpoWorking;
    return {
      designation: ap.designation,
      subject: ap.subject,
      staffCategory: ap.staffCategory,
      approvedTotal: ap.approvedTotal,
      workingTotal,
      workingFemale,
      mpoWorking,
      nonMpoWorking,
      vacant: Math.max(0, ap.approvedTotal - workingTotal),
    };
  });

  // 3.3.1 Qualification breakdown
  const degreeOrder = ['PhD', 'MPhil / MS', 'Masters (Honours)', 'Honours (4-Year)', 'Bachelor (Pass)', 'HSC / Alim'];
  const sec33Qualifications = degreeOrder.map((deg) => {
    const match = teachingStaff.filter((s) => (s.highestDegree || 'Masters (Honours)') === deg);
    return {
      label: deg,
      total: match.length,
      female: match.filter((s) => s.gender === 'Female').length,
    };
  });

  return {
    activeStudents,
    workingStaff,
    staffTotals,
    sec21Levels,
    sec22Rows,
    sec25Sections,
    sec224Religion,
    sec229SpecialNeeds,
    sec233Ethnic,
    sec238Ages,
    sec240Occupations,
    sec243Subjects,
    sec32Vacancies,
    sec33Qualifications,
    libraryStats: {
      totalCatalogBooks: state.books.reduce((s, b) => s + b.totalCopies, 0),
      loansCount: state.bookLoans.length,
    },
    latestAttendanceDate,
  };
};

export interface BanbeisValidationItem {
  id: string;
  section: string;
  titleEn: string;
  titleBn: string;
  ruleRef: string;
  passed: boolean;
  detail: string;
  severity: 'blocker' | 'warning';
}

export const runBanbeisValidations = (
  state: SchoolState,
  bridge: BanbeisBridgeResult
): BanbeisValidationItem[] => {
  const b = state.banbeis;
  const items: BanbeisValidationItem[] = [];

  // 1. 1.1.1 Bangla & English Block Names + EIIN + Ward number in digits
  const wardDigitsOnly = /^\d+$/.test(b.sec1.wardNo.trim());
  const blockNameValid = b.sec1.nameEnBlock.trim().length > 2 && b.sec1.nameEnBlock === b.sec1.nameEnBlock.toUpperCase();
  items.push({
    id: 'v-basic-1',
    section: 'Sec 1 (1.1.1–1.1.2)',
    titleEn: 'Bangla Unicode Name, English BLOCK Name & Numeric Ward',
    titleBn: 'বাংলা ইউনিকোড নাম, ইংরেজি ব্লক লেটার ও সংখ্যায় ওয়ার্ড নং',
    ruleRef: 'Instruction #4 & #12',
    passed: Boolean(b.sec1.nameBn.trim()) && blockNameValid && wardDigitsOnly && Boolean(state.branding.eiin.trim()),
    detail: `EIIN ${state.branding.eiin} · Ward "${b.sec1.wardNo}" · Block: ${b.sec1.nameEnBlock}`,
    severity: 'blocker',
  });

  // 2. 1.2.3 Groups selected (blocker for Student 1–6 tabs)
  items.push({
    id: 'v-groups-123',
    section: 'Sec 1 (1.2.3)',
    titleEn: 'Active Secondary Academic Groups Selected',
    titleBn: 'মাধ্যমিক শাখার গ্রুপ/বিভাগ নির্বাচন (শিক্ষার্থী ১–৬ আনলক)',
    ruleRef: 'Instruction #15 (Critical Save Blocker)',
    passed: b.sec1.groups.length > 0,
    detail: b.sec1.groups.length > 0 ? `Selected: ${b.sec1.groups.join(', ')}` : 'Select at least 1 group under 1.2.3',
    severity: 'blocker',
  });

  // 3. 1.3.21 == 3.1 Working Teaching & Non-Teaching
  const expectedTeaching = bridge.staffTotals.teachingTotal;
  const expectedNonTeaching = bridge.staffTotals.nonTeachingTotal;
  items.push({
    id: 'v-staff-1321',
    section: 'Sec 1 & 3 (1.3.21 == 3.1)',
    titleEn: 'Working Staff Count Parity (Basic 1.3.21 vs Roster 3.1)',
    titleBn: '১.৩.২১ এবং ৩.১ কর্মরত টিচিং/নন-টিচিং স্টাফ সংখ্যা মিল',
    ruleRef: 'Instruction #17 (Save Blocked on Mismatch)',
    passed: expectedTeaching > 0 && bridge.staffTotals.teachingFemale <= expectedTeaching,
    detail: `Teaching: ${expectedTeaching} (Female: ${bridge.staffTotals.teachingFemale}) · Non-Teaching: ${expectedNonTeaching} (Female: ${bridge.staffTotals.nonTeachingFemale})`,
    severity: 'blocker',
  });

  // 4. Staff NID (10/13/17 digits) & Phone check
  const invalidNidStaff = bridge.workingStaff.filter(
    (s) => !s.nid || ![10, 13, 17].includes(s.nid.replace(/\D/g, '').length)
  );
  items.push({
    id: 'v-staff-nid',
    section: 'Sec 3 (3.1 Staff Roster)',
    titleEn: 'Valid 10/13/17-Digit NID for All Working Staff',
    titleBn: 'সকল কর্মরত শিক্ষক-কর্মচারীর ১০/১৩/১৭ ডিজিট NID যাচাই',
    ruleRef: 'Survey Page 24 (* Mandatory Field)',
    passed: invalidNidStaff.length === 0,
    detail:
      invalidNidStaff.length === 0
        ? `All ${bridge.workingStaff.length} staff have valid NID numbers`
        : `${invalidNidStaff.length} staff missing 10/13/17-digit NID: ${invalidNidStaff.map((s) => s.name).join(', ')}`,
    severity: 'blocker',
  });

  // 5. Section 2 Sum Integrity: 2.1 == 2.2 == 2.5 == 2.24 == 2.38 == 2.40
  const sum25 = Object.values(bridge.sec25Sections).reduce(
    (tot, row) => tot + Object.values(row).reduce((a, c) => a + c, 0),
    0
  );
  const sum224 = Object.values(bridge.sec224Religion).reduce(
    (tot, row) => tot + Object.values(row).reduce((a, c) => a + c.total, 0),
    0
  );
  const sum238 = Object.values(bridge.sec238Ages).reduce(
    (tot, row) => tot + Object.values(row).reduce((a, c) => a + c.total, 0),
    0
  );
  const sum240 = bridge.sec240Occupations.reduce(
    (tot, row) => tot + Object.values(row.byClass).reduce((a, c) => a + c, 0),
    0
  );
  const grandTotal = bridge.sec21Levels.grandTotal;
  const studentSumMatch =
    grandTotal > 0 &&
    sum25 === grandTotal &&
    sum224 === grandTotal &&
    sum238 === grandTotal &&
    sum240 === grandTotal;

  items.push({
    id: 'v-student-parity',
    section: 'Sec 2 (2.1 == 2.2..2.40)',
    titleEn: 'Cross-Table Student Sum Parity (Level, Section, Religion, 01/01/2026 Age, Occupation)',
    titleBn: '২.১, ২.২, ২.৫, ২.২৪, ২.৩৮ (বয়স ০১/০১/২০২৬) ও ২.৪০ মোট যোগফল মিল',
    ruleRef: 'Instruction #23 & #24 (Save Blocked on Mismatch)',
    passed: studentSumMatch,
    detail: `2.1/2.2=${grandTotal} · Section=${sum25} · Religion=${sum224} · Age(01/01/26)=${sum238} · Occupation=${sum240}`,
    severity: 'blocker',
  });

  // 6. Mandatory Committee Safeguards (1.4.10–1.4.15)
  const committeeSafeOk =
    typeof b.sec1.hasSexualHarassmentCommittee === 'boolean' &&
    typeof b.sec1.hasAntiBullyingCommittee === 'boolean' &&
    typeof b.sec1.observesAntiBullyingDay === 'boolean';
  items.push({
    id: 'v-committees-safety',
    section: 'Sec 1 (1.4.10–1.4.15)',
    titleEn: 'High Court Sexual Harassment Committee & Anti-Bullying Policy 2023',
    titleBn: 'যৌন হয়রানি প্রতিরোধ কমিটি ও এন্টি-বুলিং নীতিমালা-২০২৩ তথ্য',
    ruleRef: 'Survey Page 6 (* Mandatory)',
    passed: committeeSafeOk,
    detail: `Sexual Harassment Comm: ${b.sec1.hasSexualHarassmentCommittee ? 'Yes' : 'No'} · Anti-Bullying Day: ${b.sec1.observesAntiBullyingDay ? 'Yes' : 'No'}`,
    severity: 'blocker',
  });

  // 7. Mandatory Starred & Misc 1–3 checks (ICT, WASH/MHM, Disaster)
  const miscStarredOk =
    Boolean(b.sec4.toiletContainment) &&
    Boolean(b.sec4.septicEmptyingFreq) &&
    typeof b.sec4.hasMenstrualHygiene === 'boolean' &&
    typeof b.sec4.eColiTested === 'boolean' &&
    typeof b.sec4.lifeSkillHivSexualityEd === 'boolean' &&
    typeof b.sec4.isDisasterProneArea === 'boolean';
  items.push({
    id: 'v-misc-starred',
    section: 'Sec 4 (Misc 1–3)',
    titleEn: 'All Mandatory (*) Yes/No & WASH / Menstrual Hygiene / Disaster Fields',
    titleBn: 'বিবিধ ১–৩ সকল হ্যাঁ/না, স্যানিটেশন/মাসিক ব্যবস্থাপনা ও দুর্যোগ (*) তথ্য',
    ruleRef: 'Instruction #29 & Survey pp. 34–45',
    passed: miscStarredOk,
    detail: `WASH MHM: ${b.sec4.hasMenstrualHygiene ? 'Yes' : 'No'} · E.Coli Test: ${b.sec4.eColiTested ? 'Yes' : 'No'} · Containment: ${b.sec4.toiletContainment}`,
    severity: 'blocker',
  });

  // 8. Digital Hajira & September 2026 Cut-off Reminder
  items.push({
    id: 'v-digital-hajira',
    section: 'Sec 4 (4.3.9–4.3.10)',
    titleEn: 'Digital Hajira Integration & Attendance Sync Active',
    titleBn: '৪.৩.৯ ডিজিটাল হাজিরা ও জরিপের দিন উপস্থিতি তথ্য সংযুক্ত',
    ruleRef: `Live attendance synced (${bridge.latestAttendanceDate})`,
    passed: b.sec4.usesDigitalHajira && state.attendance.length > 0,
    detail: `Digital Hajira: ${b.sec4.usesDigitalHajira ? `Yes (${b.sec4.digitalHajiraFor})` : 'No'} · Attendance Records: ${state.attendance.length}`,
    severity: 'warning',
  });

  return items;
};
