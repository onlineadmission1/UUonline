import { PROGRAMS_DATA, type ProgramItem } from './universityData';

export interface SemesterCurriculum {
  semester: string;
  subjects: string[];
}

export interface ProgramDetailSpec {
  slug: string;
  shortCode: 'MBA' | 'MCA' | 'BBA' | 'BCA' | 'BA';
  level: 'Postgraduate Program' | 'Undergraduate Program';
  headline: string;
  tagline: string;
  overviewParagraphs: string[];
  durationLabel: string;
  totalFee: string;
  semesterFee: string;
  emiNote: string;
  credits: string;
  eligibility: string;
  learningMode: string;
  highlights: string[];
  specializations: string[];
  semesters: SemesterCurriculum[];
  careerRoles: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const PROGRAM_DETAILS_LIST: ProgramDetailSpec[] = [
  {
    slug: 'mba',
    shortCode: 'MBA',
    level: 'Postgraduate Program',
    headline: 'Online Master of Business Administration (MBA)',
    tagline:
      'NAAC A+ Accredited & UGC-Entitled 2-Year Online MBA designed for aspiring leaders, working professionals, and entrepreneurs.',
    overviewParagraphs: [
      'The Online MBA at Uttaranchal University is a globally recognized, UGC-entitled postgraduate management degree crafted with industry leaders and top academicians. Through interactive live classes, real-world case studies, and 24x7 ULMS access, learners build strategic leadership, analytical, and cross-functional management capabilities.',
      'Equivalent to a regular on-campus MBA degree under UGC guidelines, the program empowers graduates and working executives to accelerate into leadership roles across finance, marketing, HR, analytics, IT, and international business without interrupting their career.',
    ],
    durationLabel: '2 Years (4 Semesters)',
    totalFee: 'INR 1,30,000',
    semesterFee: 'INR 32,500 / Semester',
    emiNote: 'No-Cost EMI & up to 30% Merit / Early-Bird Scholarship available',
    credits: '80 Credits',
    eligibility:
      'Bachelor’s degree of minimum 3 years duration from a recognized university with at least 50% aggregate marks (45% for reserved categories).',
    learningMode: '100% Online Live + Recorded Lectures via ULMS',
    highlights: [
      'UGC-Entitled & NAAC A+ Grade Accredited University Degree',
      'Dual & Industry-Aligned Specializations in High-Demand Domains',
      '1-on-1 Dedicated Academic Mentorship & Placement Assistance',
      'Interactive Case Studies, Harvard-Style Simulations & Capstone Project',
      'Online Proctored Examinations from the Comfort of Home',
      '24x7 Access to Integrated LMS, e-Books & Digital Library',
    ],
    specializations: [
      'Marketing Management',
      'Financial Management',
      'Human Resource Management',
      'Business Analytics',
      'Information Technology',
      'Digital Marketing',
      'International Business',
      'Operations & Supply Chain Management',
    ],
    semesters: [
      {
        semester: 'Semester 1',
        subjects: [
          'Management Concepts & Organizational Behaviour',
          'Managerial Economics',
          'Accounting for Managers',
          'Business Statistics & Quantitative Techniques',
          'Business Environment & Legal Aspects',
          'Business Communication & Executive Skills',
        ],
      },
      {
        semester: 'Semester 2',
        subjects: [
          'Financial Management',
          'Marketing Management',
          'Human Resource Management',
          'Production & Operations Management',
          'Business Research Methodology',
          'Management Information Systems (MIS)',
        ],
      },
      {
        semester: 'Semester 3',
        subjects: [
          'Strategic Management & Corporate Governance',
          'Entrepreneurship & Innovation Management',
          'Specialization Core Paper I',
          'Specialization Core Paper II',
          'Specialization Elective I',
          'Summer Internship / Industry Project Report',
        ],
      },
      {
        semester: 'Semester 4',
        subjects: [
          'International Business & Global Trade',
          'Project Management',
          'Specialization Core Paper III',
          'Specialization Elective II',
          'Business Ethics & Sustainability',
          'Final Research Dissertation / Capstone Project',
        ],
      },
    ],
    careerRoles: [
      'Business Analyst',
      'Marketing Manager',
      'Financial Controller',
      'HR Business Partner',
      'Operations Lead',
      'Product & Strategy Manager',
    ],
    faqs: [
      {
        question: 'Is the Online MBA from Uttaranchal University valid for government and corporate jobs?',
        answer:
          'Yes. Uttaranchal University holds NAAC A+ accreditation and UGC-DEB entitlement. Under UGC regulations, online degrees are treated at par with regular on-campus degrees.',
      },
      {
        question: 'Can I choose specializations in the Online MBA program?',
        answer:
          'Yes. After completing core management foundations in Semesters 1 and 2, you can select specialization electives such as Marketing, Finance, HR, Business Analytics, Digital Marketing, IT, or International Business.',
      },
      {
        question: 'Are exams conducted online?',
        answer:
          'Yes, all semester examinations and continuous assessments are conducted in secure online proctored mode, making it ideal for working professionals.',
      },
      {
        question: 'Is No-Cost EMI available for the Online MBA fee?',
        answer:
          'Yes, flexible semester-wise payments, No-Cost EMI plans, and scholarships up to 30% for eligible candidates are available.',
      },
    ],
  },
  {
    slug: 'mca',
    shortCode: 'MCA',
    level: 'Postgraduate Program',
    headline: 'Online Master of Computer Applications (MCA)',
    tagline:
      'UGC-Entitled 2-Year Online MCA built to master full-stack software engineering, cloud systems, data science, and modern AI.',
    overviewParagraphs: [
      'The Online MCA program at Uttaranchal University prepares graduates for senior engineering, architecture, and technology leadership roles. Blending rigorous computer science theory with coding labs, database architecture, and software engineering, the curriculum reflects contemporary tech-industry standards.',
      'Learners gain hands-on exposure to Python, Java, cloud computing, cybersecurity, and machine learning concepts through live expert sessions, guided virtual labs, and an industry-focused final-semester capstone project.',
    ],
    durationLabel: '2 Years (4 Semesters)',
    totalFee: 'INR 1,10,000',
    semesterFee: 'INR 27,500 / Semester',
    emiNote: 'No-Cost EMI & up to 30% Scholarship support available',
    credits: '80 Credits',
    eligibility:
      'Passed BCA / B.Sc. (CS/IT) / B.E. / B.Tech (CSE/IT) or graduation in any stream (preferably with Mathematics at 10+2 or graduation level) with min. 50% marks (45% reserved).',
    learningMode: '100% Online Live + Recorded Coding Labs via ULMS',
    highlights: [
      'UGC-Entitled & AICTE-Compliant Postgraduate IT Degree',
      'Strong Focus on Data Structures, Cloud, AI & Full-Stack Tech',
      'Practical Virtual Coding Labs & Real-World Software Projects',
      'Dedicated Tech Career Mentorship & Corporate Resource Support',
      'Bridge Module Support for Non-Mathematics Graduates',
      'Online Proctored Assessments & 24x7 Digital Library Access',
    ],
    specializations: [
      'Full-Stack Software Engineering',
      'Cloud Computing & DevOps',
      'Data Analytics & Machine Learning',
      'Cyber Security & Network Defense',
    ],
    semesters: [
      {
        semester: 'Semester 1',
        subjects: [
          'Discrete Mathematics & Computational Logic',
          'Object-Oriented Programming with Python & C++',
          'Data Structures & Algorithms',
          'Computer Organization & Architecture',
          'Database Management Systems (DBMS)',
          'Programming & Database Lab',
        ],
      },
      {
        semester: 'Semester 2',
        subjects: [
          'Operating Systems & Linux Administration',
          'Software Engineering & Agile Methodology',
          'Web Technologies (HTML5, CSS3, JavaScript & React)',
          'Computer Networks & Security Fundamentals',
          'Java Enterprise Programming',
          'Web & Java Application Lab',
        ],
      },
      {
        semester: 'Semester 3',
        subjects: [
          'Design & Analysis of Algorithms',
          'Cloud Computing Architecture',
          'Artificial Intelligence & Machine Learning',
          'Big Data & NoSQL Databases',
          'Elective Specialization I',
          'Mini Software Development Project',
        ],
      },
      {
        semester: 'Semester 4',
        subjects: [
          'Cyber Security & Ethical Hacking',
          'Mobile Application Development',
          'Elective Specialization II',
          'Software Testing & Quality Assurance',
          'Major Industry Capstone Project & Viva Voce',
        ],
      },
    ],
    careerRoles: [
      'Software Engineer',
      'Full-Stack Developer',
      'Cloud Solutions Architect',
      'Data Engineer',
      'Cyber Security Analyst',
      'Technical Lead',
    ],
    faqs: [
      {
        question: 'Can a B.Com, BA, or non-CS graduate apply for Online MCA?',
        answer:
          'Yes, graduates from any recognized stream can apply provided they meet the minimum percentage requirement; applicants without Mathematics at 10+2 or graduation level complete a university bridge course.',
      },
      {
        question: 'Does the Online MCA include practical coding and project work?',
        answer:
          'Yes, each semester includes guided lab coursework, software builds, and a comprehensive final-semester Capstone Project.',
      },
      {
        question: 'Is the degree valid for MNC placements and overseas WES evaluation?',
        answer:
          'Yes, Uttaranchal University is UGC-entitled and NAAC A+ accredited, ensuring validity for MNC hiring, higher studies, and international credential evaluations.',
      },
    ],
  },
  {
    slug: 'bba',
    shortCode: 'BBA',
    level: 'Undergraduate Program',
    headline: 'Online Bachelor of Business Administration (BBA)',
    tagline:
      'UGC-Entitled 3-Year Undergraduate Management Degree that builds your foundation in business, finance, marketing, and entrepreneurship.',
    overviewParagraphs: [
      'The Online BBA from Uttaranchal University is an ideal launchpad for 10+2 graduates and early-career learners aiming to step into corporate management, banking, digital commerce, or entrepreneurship. The 6-semester curriculum balances foundational business theory with modern analytics and communication skills.',
      'With interactive faculty classes, recorded lectures, dedicated academic mentors, and placement assistance, students acquire practical business acumen right from their first semester.',
    ],
    durationLabel: '3 Years (6 Semesters)',
    totalFee: 'INR 1,05,000',
    semesterFee: 'INR 17,500 / Semester',
    emiNote: 'Easy Semester Payments, No-Cost EMI & up to 30% Scholarship',
    credits: '120 Credits',
    eligibility:
      'Passed 10+2 (Higher Secondary) or equivalent examination from any recognized Central or State Board in any stream.',
    learningMode: '100% Online Live + Recorded Sessions via ULMS',
    highlights: [
      'UGC-Entitled 3-Year Bachelor Degree Equivalent to On-Campus BBA',
      'Strong Business Core + Modern Digital & Financial Modules',
      'Personalized 1-on-1 Mentorship & Career Readiness Workshops',
      'Industry Case Discussions & Practical Business Projects',
      'Affordable Fee Structure with No-Cost EMI Facility',
      'Seamless Gateway to MBA, Corporate Roles, or Startup Leadership',
    ],
    specializations: [
      'Marketing & Brand Management',
      'Human Resource Management',
      'Financial & Banking Operations',
      'Digital Marketing & E-Commerce',
      'International Business',
    ],
    semesters: [
      {
        semester: 'Semester 1',
        subjects: [
          'Principles of Management',
          'Microeconomics for Business',
          'Financial Accounting',
          'Business Communication',
          'Computer Applications in Management',
        ],
      },
      {
        semester: 'Semester 2',
        subjects: [
          'Organizational Behaviour',
          'Macroeconomics & Policy',
          'Cost & Management Accounting',
          'Business Statistics',
          'Environmental Studies & Corporate Ethics',
        ],
      },
      {
        semester: 'Semester 3',
        subjects: [
          'Marketing Management',
          'Human Resource Management',
          'Business Laws & Regulatory Framework',
          'Management Information Systems',
          'Entrepreneurship Development',
        ],
      },
      {
        semester: 'Semester 4',
        subjects: [
          'Financial Management',
          'Production & Operations Management',
          'Research Methodology for Business',
          'Consumer Behaviour & Sales',
          'E-Commerce & Digital Business',
        ],
      },
      {
        semester: 'Semester 5',
        subjects: [
          'Strategic Management',
          'International Business Environment',
          'Specialization Elective I',
          'Specialization Elective II',
          'Industry Training / Project Seminar',
        ],
      },
      {
        semester: 'Semester 6',
        subjects: [
          'Corporate Governance & Social Responsibility',
          'Project Management',
          'Specialization Elective III',
          'Business Analytics Basics',
          'Comprehensive Research Project & Viva',
        ],
      },
    ],
    careerRoles: [
      'Management Trainee',
      'Marketing Executive',
      'Financial Analyst',
      'HR Coordinator',
      'Business Development Associate',
      'Operations Executive',
    ],
    faqs: [
      {
        question: 'Who is eligible to enroll in Online BBA?',
        answer:
          'Students who have completed 10+2 (or equivalent) from a recognized board in Commerce, Science, or Arts are eligible to apply.',
      },
      {
        question: 'Can I pursue an MBA or government competitive exams after Online BBA?',
        answer:
          'Yes. Since the degree is UGC-entitled and equivalent to a regular bachelor’s degree, it makes you eligible for MBA programs, UPSC/SSC exams, and corporate jobs.',
      },
    ],
  },
  {
    slug: 'bca',
    shortCode: 'BCA',
    level: 'Undergraduate Program',
    headline: 'Online Bachelor of Computer Applications (BCA)',
    tagline:
      'UGC-Entitled 3-Year Tech Undergraduate Program focused on programming, web development, databases, and cloud fundamentals.',
    overviewParagraphs: [
      'Designed for tech-enthusiastic 10+2 graduates and working learners, the Online BCA at Uttaranchal University builds strong practical fluency across C, C++, Java, Python, relational databases, computer networks, and web application engineering.',
      'Delivered through the university’s interactive ULMS platform with live faculty guidance, virtual programming exercises, and project work, graduates are prepared for entry-level developer roles or higher studies like MCA.',
    ],
    durationLabel: '3 Years (6 Semesters)',
    totalFee: 'INR 1,05,000',
    semesterFee: 'INR 17,500 / Semester',
    emiNote: 'Flexible Semester Fee & up to 30% Scholarship available',
    credits: '120 Credits',
    eligibility:
      'Passed 10+2 or equivalent examination from a recognized board (preferably with Mathematics / Computer Science).',
    learningMode: '100% Online Live + Recorded Programming Labs via ULMS',
    highlights: [
      'UGC-Entitled 3-Year Technical Degree in Computer Applications',
      'Hands-On Coding in C, C++, Java, Python, SQL & Web Stack',
      'Dedicated Doubt-Clearing & Virtual Lab Support',
      'Placement Preparation & Technical Interview Guidance',
      'Online Examinations & 24x7 Recorded Lecture Archive',
      'Direct Foundation Pathway to Online MCA & IT Certifications',
    ],
    specializations: [
      'Web & Mobile App Development',
      'Database & Cloud Systems',
      'Data Analytics Fundamentals',
      'Cyber Security Essentials',
    ],
    semesters: [
      {
        semester: 'Semester 1',
        subjects: [
          'Fundamentals of Computers & IT',
          'Programming Principles using C',
          'Discrete Mathematics I',
          'Digital Electronics',
          'Technical Communication & C Lab',
        ],
      },
      {
        semester: 'Semester 2',
        subjects: [
          'Object-Oriented Programming with C++',
          'Data Structures',
          'Computer Organization',
          'Discrete Mathematics II',
          'Data Structures & C++ Lab',
        ],
      },
      {
        semester: 'Semester 3',
        subjects: [
          'Database Management Systems (SQL)',
          'Operating Systems',
          'Web Designing (HTML, CSS, JavaScript)',
          'Software Engineering',
          'DBMS & Web Lab',
        ],
      },
      {
        semester: 'Semester 4',
        subjects: [
          'Core Java Programming',
          'Computer Networks',
          'Python Programming',
          'Numerical & Statistical Techniques',
          'Java & Python Practical Lab',
        ],
      },
      {
        semester: 'Semester 5',
        subjects: [
          'Cloud Computing Basics',
          'Full-Stack Web Development',
          'Cyber Security & Information Systems',
          'Departmental Elective I',
          'Minor Software Project',
        ],
      },
      {
        semester: 'Semester 6',
        subjects: [
          'Data Analytics & Visualization',
          'Mobile Computing',
          'E-Commerce Systems',
          'Major Capstone Project & Viva Voce',
        ],
      },
    ],
    careerRoles: [
      'Junior Software Developer',
      'Web Developer',
      'Database Administrator',
      'QA / Software Tester',
      'IT Support Specialist',
      'System Analyst',
    ],
    faqs: [
      {
        question: 'What programming languages are covered in Online BCA?',
        answer:
          'You will learn C, C++, Java, Python, SQL, and modern frontend/backend web development technologies through structured coursework and labs.',
      },
      {
        question: 'Is Online BCA valid for MCA admissions and IT company jobs?',
        answer:
          'Yes, Online BCA from Uttaranchal University is UGC-entitled and accepted by top IT employers as well as universities for MCA and MBA programs.',
      },
    ],
  },
  {
    slug: 'ba',
    shortCode: 'BA',
    level: 'Undergraduate Program',
    headline: 'Online Bachelor of Arts (BA)',
    tagline:
      'UGC-Entitled 3-Year Liberal Arts & Humanities Degree ideal for Civil Services aspirants, educators, and communication professionals.',
    overviewParagraphs: [
      'The Online Bachelor of Arts (BA) program from Uttaranchal University offers a multidisciplinary, research-oriented foundation across core humanities and social sciences including English, History, Political Science, Economics, and Sociology.',
      'Tailored with maximum flexibility and affordable tuition, the program is especially popular among UPSC/State PCS aspirants, creative professionals, and working learners who want a recognized university degree alongside exam preparation or work commitments.',
    ],
    durationLabel: '3 Years (6 Semesters)',
    totalFee: 'INR 57,000',
    semesterFee: 'INR 9,500 / Semester',
    emiNote: 'Most Affordable Undergraduate Program with Scholarship Support',
    credits: '120 Credits',
    eligibility:
      'Passed 10+2 (Higher Secondary) or equivalent examination from a recognized board in any stream.',
    learningMode: '100% Online Live + Recorded Lectures via ULMS',
    highlights: [
      'UGC-Entitled 3-Year Bachelor of Arts Equivalent to Regular Degree',
      'Ideal Academic Alignment for UPSC, SSC & State Civil Services',
      'Flexible Multidisciplinary Electives & Communication Enhancement',
      'Experienced Humanities Faculty & Dedicated Student Mentors',
      'Highly Economical Fee Plan with Online Examinations',
      'Digital e-Library & 24x7 Recorded Study Resources',
    ],
    specializations: [
      'English Literature & Communication',
      'Political Science & Public Policy',
      'History & Cultural Studies',
      'Economics & Development Studies',
      'Sociology',
    ],
    semesters: [
      {
        semester: 'Semester 1',
        subjects: [
          'Academic English & Communication Skills',
          'Ancient Indian History',
          'Foundations of Political Theory',
          'Microeconomic Theory',
          'Introduction to Sociology',
        ],
      },
      {
        semester: 'Semester 2',
        subjects: [
          'English Prose & Literary Appreciation',
          'Medieval Indian History',
          'Indian Government & Politics',
          'Macroeconomic Analysis',
          'Indian Society & Social Institutions',
        ],
      },
      {
        semester: 'Semester 3',
        subjects: [
          'Modern Indian History',
          'Comparative Politics',
          'Development Economics',
          'Social Research Methods',
          'Environmental Studies & Civic Ethics',
        ],
      },
      {
        semester: 'Semester 4',
        subjects: [
          'Contemporary World History',
          'Public Administration Principles',
          'Indian Economy & Policy',
          'Professional & Creative Writing',
          'Skill Enhancement Elective I',
        ],
      },
      {
        semester: 'Semester 5',
        subjects: [
          'International Relations',
          'Modern Literature & Criticism',
          'Social Demography & Urban Studies',
          'Discipline Elective I',
          'Project Work / Field Study Report',
        ],
      },
      {
        semester: 'Semester 6',
        subjects: [
          'Indian Political Thought',
          'Public Finance & Budgeting',
          'Media, Communication & Culture',
          'Discipline Elective II',
          'Comprehensive Seminar & Viva Voce',
        ],
      },
    ],
    careerRoles: [
      'Civil Services & Govt. Aspirant',
      'Content & Editorial Specialist',
      'Policy & Research Associate',
      'Public Relations Executive',
      'Educator / Academic Coordinator',
      'NGO & Development Officer',
    ],
    faqs: [
      {
        question: 'Is Online BA from Uttaranchal University valid for UPSC and State PSC exams?',
        answer:
          'Yes. Because Uttaranchal University is UGC-entitled and NAAC A+ accredited, an Online BA qualifies candidates for UPSC, State PSC, SSC, Banking, and all graduate-level examinations.',
      },
      {
        question: 'How affordable is the Online BA program?',
        answer:
          'The total 3-year program fee is INR 57,000 (INR 9,500 per semester), with scholarship concessions and digital study materials included.',
      },
    ],
  },
];

export function getProgramDetailBySlug(slug?: string): {
  spec: ProgramDetailSpec;
  card: ProgramItem;
} | null {
  if (!slug) return null;
  const normalized = slug.toLowerCase().replace(/^online-/, '').trim();
  const spec = PROGRAM_DETAILS_LIST.find((p) => p.slug === normalized);
  if (!spec) return null;
  const card =
    PROGRAMS_DATA.find((c) => c.shortCode.trim().toLowerCase() === spec.slug) ?? PROGRAMS_DATA[0];
  return { spec, card };
}
