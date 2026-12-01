export interface BannerItem {
  id: number;
  image: string;
  type: 'desktop' | 'mobile';
}

export interface AccreditationItem {
  id: number;
  title: string;
  subtitle: string;
  image: string;
}

export interface ProgramItem {
  id: number;
  course: string;
  shortCode: string;
  duration: string;
  fees: string;
  approvedBy: string;
  courseImg: string;
}

export interface WhyPursueItem {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export interface CertificateData {
  id: number;
  title: string;
  subtitle: string;
  advantage: string;
  certificateImg: string;
}

export interface CompanyLogoItem {
  id: number;
  logo: string;
  name: string;
}

export interface AdmissionStepItem {
  id: number;
  title: string;
  description: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

export interface CountryOption {
  id: string;
  name: string;
  iso2: string;
  phonecode: string;
}

export const UNIVERSITY_INFO = {
  id: 5,
  name: 'Online Uttaranchal ',
  displayName: 'Online Uttaranchal',
  slug: 'online-uttaranchal',
  logo: '/assets/images/1762863769855_uttaranchal-online-university-logo.jpg',
  favicon: '/assets/images/1762863769855_Uttaranchal_University_logo.webp',
  universityTheme: 'theme-uu',
  erpApiKey: 'c0bb23f6-7861-11ed-8dcb-f23c921aa8b0',
  source: 'Partner Landing Page',
  subSource: 'Uttaranchal',
};

export const PARTNER_DETAILS = {
  id: '24803',
  name: 'VIDHYASAGAR',
  contactPersonName: 'VIDHYASAGAR',
  countryCode: '+91',
  contactNumber: '6388603391',
  whatsappNumber: '916388603391',
};

export const BANNER_DATA: BannerItem[] = [
  {
    id: 27,
    image: '/assets/images/1762863791689_Uttaranchal_University.webp',
    type: 'desktop',
  },
  {
    id: 28,
    image: '/assets/images/1782736910607_uttaranchal-university.webp',
    type: 'mobile',
  },
];

export const ACCREDITATION_DATA: AccreditationItem[] = [
  {
    id: 37,
    title: 'World Education Services',
    subtitle: '',
    image: '/assets/images/1762865796706_WES-2.jpg.webp',
  },
  {
    id: 38,
    title: 'University Grants Commission',
    subtitle: '',
    image: '/assets/images/1762865796705_UGC.webp',
  },
  {
    id: 39,
    title: 'National Assessment and Accreditation Council',
    subtitle: '',
    image: '/assets/images/1762865796705_NAAC.webp',
  },
  {
    id: 40,
    title: 'All India Council for Technical Education',
    subtitle: '',
    image: '/assets/images/1762865796705_AICTE.webp',
  },
  {
    id: 41,
    title: 'World University Rankings for Innovation',
    subtitle: '',
    image: '/assets/images/1762865796707_09.webp',
  },
  {
    id: 42,
    title: 'Association of Indian Universities',
    subtitle: '',
    image: '/assets/images/1762865796707_07.webp',
  },
  {
    id: 43,
    title: 'International Organization for Standardization',
    subtitle: '',
    image: '/assets/images/1762865796707_award-logo-8.webp',
  },
  {
    id: 44,
    title: 'THE WEEK',
    subtitle: '',
    image: '/assets/images/1762865796707_08.webp',
  },
  {
    id: 45,
    title: 'The Industrial Innovation Awards',
    subtitle: '',
    image: '/assets/images/1762865796707_02.webp',
  },
];

export const PROGRAMS_DATA: ProgramItem[] = [
  {
    id: 33,
    course: 'Bachelor of Business Administration',
    shortCode: 'BBA',
    duration: '3 Years',
    fees: 'INR 1,05,000',
    approvedBy: 'UGC, NAAC, AICTE',
    courseImg: '/assets/images/1762866204098_BBA.webp',
  },
  {
    id: 34,
    course: 'Master of Business Administration',
    shortCode: 'MBA',
    duration: '2 Years',
    fees: 'INR 1,30,000',
    approvedBy: 'UGC, NAAC, AICTE',
    courseImg: '/assets/images/1762866204097_MBA.webp',
  },
  {
    id: 35,
    course: 'Master of Computer Applications',
    shortCode: 'MCA',
    duration: '2 Years',
    fees: 'INR 1,10,000',
    approvedBy: 'UGC, NAAC, AICTE',
    courseImg: '/assets/images/1762866204097_MCA.webp',
  },
  {
    id: 36,
    course: 'Bachelor of Computer Applications ',
    shortCode: 'BCA',
    duration: '3 Years',
    fees: 'INR 1,05,000',
    approvedBy: 'UGC, NAAC, AICTE',
    courseImg: '/assets/images/1762866204098_BCA_2.webp',
  },
  {
    id: 37,
    course: 'Bachelor of Arts ',
    shortCode: 'BA',
    duration: '3 Years',
    fees: 'INR 57,000',
    approvedBy: 'UGC, NAAC, AICTE',
    courseImg: '/assets/images/1762866204099_BA.webp',
  },
];

export const WHY_PURSUE_DATA: WhyPursueItem[] = [
  {
    id: 17,
    title: 'Prodigious faculty and World-Class Curriculum',
    description:
      'Our intensive MBA curriculum hones your skills in business including finance, marketing, and Human resource.',
    icon: '/assets/images/1762867333573_download_(3).webp',
  },
  {
    id: 18,
    title: '1-on-1 Personalised Mentorship',
    description:
      'To provide support at every step, a dedicated mentor is assigned to each student.',
    icon: '/assets/images/1762867333574_Experienced_faculty_&_mentors.webp',
  },
  {
    id: 19,
    title: 'Reputed Degree from a Top Ranked University',
    description:
      'With NAAC A+ Grade, Uttaranchal University stands tall in the league of top universities in the country, and its degrees are highly valued and recognised by top corporates in India.',
    icon: '/assets/images/1762867333574_download_(2).webp',
  },
  {
    id: 20,
    title: 'Integrated LMS & e-library',
    description:
      'With thousands of e-books at your disposal, the Integrated Learning Management System is there to assist students 24x7.',
    icon: '/assets/images/1762867333575_download_(1).webp',
  },
];

export const CERTIFICATE_DATA: CertificateData = {
  id: 5,
  title: 'Online Uttaranchal University Sample Certificate',
  subtitle: 'Get a prestigious degree',
  advantage: '',
  certificateImg: '/assets/images/1762867082397_uttaranchal_university_sample_certificate...webp',
};

export const COMPANY_LOGOS_DATA: CompanyLogoItem[] = [
  { id: 54, logo: '/assets/images/1762867004337_jn5pixodafvih8elgnbz.webp', name: 'Partner 1' },
  { id: 55, logo: '/assets/images/1762867004337_COGNIZANT.webp', name: 'Cognizant' },
  { id: 56, logo: '/assets/images/1762867004334_AMAZON.webp', name: 'Amazon' },
  { id: 57, logo: '/assets/images/1762867004337_j4auvxxm48s5z2hyodcv.webp', name: 'Partner 4' },
  { id: 58, logo: '/assets/images/1762867004338_sqlihcb9emixakvt9hff.webp', name: 'Partner 5' },
  { id: 59, logo: '/assets/images/1762867004339_8.webp', name: 'Partner 6' },
  { id: 60, logo: '/assets/images/1762867004335_INFOSYS.webp', name: 'Infosys' },
  { id: 61, logo: '/assets/images/1762867004335_ACCENTURE.webp', name: 'Accenture' },
  { id: 62, logo: '/assets/images/1762867004339_72.webp', name: 'Partner 9' },
  { id: 63, logo: '/assets/images/1762867004339_6.webp', name: 'Partner 10' },
  { id: 64, logo: '/assets/images/1762867004338_74.webp', name: 'Partner 11' },
  { id: 65, logo: '/assets/images/1762867004340_15.webp', name: 'Partner 12' },
  { id: 66, logo: '/assets/images/1762867004338_81.webp', name: 'Partner 13' },
  { id: 67, logo: '/assets/images/1762867004338_17.webp', name: 'Partner 14' },
  { id: 68, logo: '/assets/images/1762867004336_AXIS_BANK.webp', name: 'Axis Bank' },
  { id: 69, logo: '/assets/images/1762867004335_HCL.webp', name: 'HCL' },
];

export const ADMISSION_STEPS_DATA: AdmissionStepItem[] = [
  {
    id: 25,
    title: 'Fill the Application Form Online',
    description:
      'The Apply page will open where the candidate has to register themselves by filling out the necessary details.',
  },
  {
    id: 26,
    title: 'Proceed to the Program Fee',
    description:
      'After successfully filling up the application form, pay the required fee as mentioned.',
  },
  {
    id: 27,
    title: 'Get your LMS Credentials',
    description:
      'Upon successful verification, the admission confirmation mail is sent to the candidate via the contact information given at the time of registration.',
  },
  {
    id: 28,
    title: 'Upload your Documents and Submit',
    description:
      'The registration can only be completed after successful contact verification through the OTP sent by the university.',
  },
];

export const FAQS_DATA: FaqItem[] = [
  {
    id: 31,
    question: 'Is an online degree from online Uttaranchal university valid or not?',
    answer:
      'Yes, the online degree from the university is valid as the university is UGC-DEB approved.',
  },
  {
    id: 32,
    question: 'Which online UG courses are offered by Uttaranchal University?',
    answer: 'The online UG courses offered by the university are BBA, BCA, and BA.',
  },
  {
    id: 33,
    question: 'Which online PG courses are offered by Uttaranchal University?',
    answer: 'The online PG courses offered by the university are- MBA and MCA.',
  },
  {
    id: 34,
    question: 'Does Online Uttaranchal University offer placement support to students?',
    answer:
      'Yes, the university provides placement support to the students through various industry tie-ups formed by the university.',
  },
];

export const COURSES_MAP: Record<string, string> = {
  '186e11d6-061a-4483-a17d-8ae895fd9f14': 'BA',
  '712f40e9-4e33-42d9-892e-4097bde59c24': 'BBA',
  '61a5cc3c-b40f-422f-bd00-f4f01cc7230f': 'BCA',
  '54d0ed7b-49b4-4cb1-b765-35d3bbb02830': 'MBA',
  'd5a56e3f-4ab6-422a-afe2-743767e7a22f': 'MCA',
};

export const COUNTRIES_LIST: CountryOption[] = [
  { id: '101', name: 'India', iso2: 'IN', phonecode: '91' },
  { id: '231', name: 'United States', iso2: 'US', phonecode: '1' },
  { id: '230', name: 'United Kingdom', iso2: 'GB', phonecode: '44' },
  { id: '229', name: 'United Arab Emirates', iso2: 'AE', phonecode: '971' },
  { id: '38', name: 'Canada', iso2: 'CA', phonecode: '1' },
  { id: '13', name: 'Australia', iso2: 'AU', phonecode: '61' },
  { id: '196', name: 'Singapore', iso2: 'SG', phonecode: '65' },
  { id: '153', name: 'Nepal', iso2: 'NP', phonecode: '977' },
  { id: '19', name: 'Bangladesh', iso2: 'BD', phonecode: '880' },
  { id: '191', name: 'Saudi Arabia', iso2: 'SA', phonecode: '966' },
];

export const INDIA_STATES: string[] = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];
