import type { ReactNode } from 'react';

interface ApprovalBadge {
  id: string;
  label: string;
  render: () => ReactNode;
}

function UgcEntitledBadge() {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full">
      <img
        src="/assets/images/1762865796705_UGC.webp"
        alt="UGC Entitled"
        width={80}
        height={64}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[74%] h-[64%] object-contain grayscale contrast-125"
      />
      <span className="text-[12px] sm:text-[13px] font-extrabold leading-none text-[#111827] tracking-tight mt-0.5">
        UGC
      </span>
      <span className="text-[9px] sm:text-[9.5px] font-medium leading-tight text-[#374151]">
        Entitled
      </span>
    </div>
  );
}

function IicBadge() {
  return (
    <svg
      viewBox="0 0 120 100"
      className="w-full h-full"
      role="img"
      aria-label="Institution's Innovation Council (Ministry of HRD Initiative)"
    >
      <circle cx="31" cy="29" r="6" fill="#e11d48" />
      <path
        d="M17 44c5-5 14-6 21-2l8 4-9 22-8-3 5-13-11-3c-4-1-7-3-6-5Z"
        fill="#f59e0b"
      />
      <path
        d="M27 39c6 10 10 21 6 33-8-4-14-14-12-26Z"
        fill="#1e3a8a"
      />
      <path
        d="M36 46c8-9 18-13 28-11-8 3-15 10-20 18Z"
        fill="#2563eb"
      />
      <text x="53" y="42" fontSize="9.2" fontWeight="800" fill="#1e3a8a" fontFamily="sans-serif">
        INSTITUTION&apos;S
      </text>
      <text x="53" y="53" fontSize="9.2" fontWeight="800" fill="#1e3a8a" fontFamily="sans-serif">
        INNOVATION
      </text>
      <text x="53" y="64" fontSize="9.2" fontWeight="800" fill="#1e3a8a" fontFamily="sans-serif">
        COUNCIL
      </text>
      <text x="53" y="74" fontSize="5.4" fontWeight="600" fill="#4b5563" fontFamily="sans-serif">
        (Ministry of HRD Initiative)
      </text>
    </svg>
  );
}

function StudyInIndiaBadge() {
  return (
    <svg viewBox="0 0 120 100" className="w-full h-full" role="img" aria-label="Study in India">
      <path d="M60 15c13 13 21 25 21 37a21 21 0 0 1-42 0c0-12 8-24 21-37Z" fill="#f97316" />
      <path d="M60 25c8 9 13 18 13 26a13 13 0 0 1-26 0c0-8 5-17 13-26Z" fill="#ffffff" />
      <path d="M60 32c5 6 8 12 8 18a8 8 0 0 1-16 0c0-6 3-12 8-18Z" fill="#16a34a" />
      <circle cx="60" cy="51" r="4" fill="#1d4ed8" />
      <text
        x="60"
        y="86"
        textAnchor="middle"
        fontSize="10.2"
        fontWeight="700"
        letterSpacing="0.5"
        fill="#f59e0b"
        fontFamily="sans-serif"
      >
        STUDY IN INDIA
      </text>
    </svg>
  );
}

function MsmeBadge() {
  return (
    <svg
      viewBox="0 0 120 100"
      className="w-full h-full"
      role="img"
      aria-label="Ministry of MSME, Govt. of India"
    >
      <g fill="#374151">
        <circle cx="24" cy="36" r="5" />
        <rect x="19" y="42" width="10" height="11" rx="2" />
        <rect x="16" y="54" width="16" height="3" rx="1" />
      </g>
      <text
        x="72"
        y="48"
        textAnchor="middle"
        fontSize="21"
        fontWeight="900"
        letterSpacing="0.4"
        fill="#1f2937"
        fontFamily="sans-serif"
      >
        MSME
      </text>
      <text x="72" y="56" textAnchor="middle" fontSize="5.2" fontWeight="700" fill="#4b5563" fontFamily="sans-serif">
        MICRO, SMALL &amp; MEDIUM ENTERPRISES
      </text>
      <text x="72" y="63" textAnchor="middle" fontSize="4.6" fontWeight="600" fill="#6b7280" fontFamily="sans-serif">
        OUR STRENGTH - OUR FUTURE
      </text>
      <text x="60" y="77" textAnchor="middle" fontSize="6.7" fontWeight="700" fill="#111827" fontFamily="sans-serif">
        Ministry of MSME, Govt. of India
      </text>
    </svg>
  );
}

function UnAcademicImpactBadge() {
  return (
    <svg
      viewBox="0 0 120 100"
      className="w-full h-full"
      role="img"
      aria-label="United Nations Academic Impact"
    >
      <text x="12" y="48" fontSize="12" fontWeight="700" fill="#111827" fontFamily="sans-serif">
        United Nations
      </text>
      <text x="12" y="62" fontSize="11.5" fontWeight="600" fill="#111827" fontFamily="sans-serif">
        Academic Impact
      </text>
      <path d="M97 38h11v6c-3-1.2-7.5-1.2-11 0V38Z" fill="#009edb" />
      <path d="M97 46h11v6c-3-1.2-7.5-1.2-11 0V46Z" fill="#f97316" />
    </svg>
  );
}

function IndoAmericanGreenBadge() {
  return (
    <svg
      viewBox="0 0 120 100"
      className="w-full h-full"
      role="img"
      aria-label="Indo-American Green University Network"
    >
      <path d="M60 15c2 5 6 7 11 7-2 5-6 7-11 5-5 2-9 0-11-5 5 0 9-2 11-7Z" fill="#65a30d" />
      <rect x="59" y="18" width="2" height="12" fill="#65a30d" />
      <polygon
        points="60,27 86,38 60,49 34,38"
        fill="none"
        stroke="#0284c7"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path d="M42 42v10c6 4 12 6 18 6s12-2 18-6V42" fill="none" stroke="#16a34a" strokeWidth="2.5" />
      <line x1="84" y1="39" x2="84" y2="54" stroke="#f59e0b" strokeWidth="2.2" />
      <rect x="26" y="61" width="68" height="1.2" fill="#0284c7" />
      <text x="60" y="71" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#0369a1" fontFamily="sans-serif">
        INDO-AMERICAN
      </text>
      <text x="60" y="79" textAnchor="middle" fontSize="6.4" fontWeight="700" fill="#16a34a" fontFamily="sans-serif">
        Green University Network
      </text>
      <text x="60" y="88" textAnchor="middle" fontSize="4.6" fontWeight="500" fill="#4b5563" fontFamily="sans-serif">
        Responsible Education for Sustainable Future
      </text>
    </svg>
  );
}

function AssochamEduTechBadge() {
  return (
    <svg
      viewBox="0 0 120 100"
      className="w-full h-full"
      role="img"
      aria-label="ASSOCHAM EduTech100 Award 2022"
    >
      <text x="60" y="31" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#7c2d12" fontFamily="sans-serif">
        ASSOCHAM
      </text>
      <rect x="44" y="34" width="32" height="1.5" fill="#dc2626" />
      <text x="60" y="51" textAnchor="middle" fontSize="14.5" fontWeight="900" fontFamily="sans-serif">
        <tspan fill="#dc2626">EduTech</tspan>
        <tspan fill="#ea580c">100</tspan>
      </text>
      <text x="60" y="64" textAnchor="middle" fontSize="6.6" fontWeight="700" fill="#111827" fontFamily="sans-serif">
        Digital Distinction
      </text>
      <text x="60" y="73" textAnchor="middle" fontSize="5.6" fontWeight="600" fill="#374151" fontFamily="sans-serif">
        Technology Conformance to NEP
      </text>
      <text x="60" y="82" textAnchor="middle" fontSize="6.2" fontWeight="700" fill="#111827" fontFamily="sans-serif">
        Award 2022
      </text>
    </svg>
  );
}

const APPROVAL_BADGES: ApprovalBadge[] = [
  {
    id: 'ugc-entitled',
    label: 'UGC Entitled',
    render: () => <UgcEntitledBadge />,
  },
  {
    id: 'naac',
    label: 'NAAC Accredited',
    render: () => (
      <img
        src="/assets/images/1762865796705_NAAC.webp"
        alt="National Assessment and Accreditation Council (NAAC)"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[88%] h-[88%] object-contain"
      />
    ),
  },
  {
    id: 'aicte',
    label: 'AICTE Approved',
    render: () => (
      <img
        src="/assets/images/1762865796705_AICTE.webp"
        alt="All India Council for Technical Education (AICTE)"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[88%] h-[88%] object-contain"
      />
    ),
  },
  {
    id: 'aiu',
    label: 'Association of Indian Universities',
    render: () => (
      <img
        src="/assets/images/1762865796707_07.webp"
        alt="Association of Indian Universities (AIU)"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[88%] h-[88%] object-contain"
      />
    ),
  },
  {
    id: 'iic',
    label: "Institution's Innovation Council",
    render: () => <IicBadge />,
  },
  {
    id: 'study-in-india',
    label: 'Study in India',
    render: () => <StudyInIndiaBadge />,
  },
  {
    id: 'msme',
    label: 'Ministry of MSME, Govt. of India',
    render: () => <MsmeBadge />,
  },
  {
    id: 'wes',
    label: 'World Education Services (WES)',
    render: () => (
      <img
        src="/assets/images/1762865796706_WES-2.jpg.webp"
        alt="World Education Services (WES)"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[92%] h-[92%] object-contain"
      />
    ),
  },
  {
    id: 'un-academic-impact',
    label: 'United Nations Academic Impact',
    render: () => <UnAcademicImpactBadge />,
  },
  {
    id: 'wuri',
    label: 'WURI Rankings',
    render: () => (
      <img
        src="/assets/images/1762865796707_09.webp"
        alt="World's Universities with Real Impact (WURI)"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[92%] h-[92%] object-contain"
      />
    ),
  },
  {
    id: 'cii',
    label: 'CII Industrial Innovation Awards 2022',
    render: () => (
      <img
        src="/assets/images/1762865796707_02.webp"
        alt="CII Industrial Innovation Awards 2022"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[90%] h-[90%] object-contain"
      />
    ),
  },
  {
    id: 'indo-american-green',
    label: 'Indo-American Green University Network',
    render: () => <IndoAmericanGreenBadge />,
  },
  {
    id: 'iso',
    label: 'ISO 9001:2015 Certified',
    render: () => (
      <img
        src="/assets/images/1762865796707_award-logo-8.webp"
        alt="ISO 9001:2015 Certified Quality Management System"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[88%] h-[88%] object-contain"
      />
    ),
  },
  {
    id: 'assocham',
    label: 'ASSOCHAM EduTech100 Award 2022',
    render: () => <AssochamEduTechBadge />,
  },
  {
    id: 'the-week',
    label: 'THE WEEK Ranking',
    render: () => (
      <img
        src="/assets/images/1762865796707_08.webp"
        alt="THE WEEK 5th Multidisciplinary Emerging University, 2023 All India"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-[92%] h-[92%] object-contain"
      />
    ),
  },
];

export function RankingSection() {
  return (
    <section id="ranking" className="py-10 sm:py-12 lg:py-16 bg-white">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 lg:pr-4">
            <h2 className="text-[22px] sm:text-[27px] lg:text-[31px] font-bold uppercase leading-[1.2] tracking-[0.01em] mb-4 sm:mb-5">
              <span className="block text-[#3e96cf]">OUR STATUTORY APPROVALS,</span>
              <span className="block text-[#bf0022]">ACCREDITATIONS,</span>
              <span className="block text-[#bf0022]">MEMBERSHIPS &amp; RANKINGS</span>
            </h2>

            <div className="space-y-4 text-[14.5px] sm:text-[15.5px] leading-[1.7] text-[#1f2937] font-normal">
              <p>
                The University came into establishment in 2013, vide Uttaranchal University Act, 2012
                (Uttarakhand Act. No. 11 of 2013) as a Private University and is located in Dehradun,
                the Capital city of the Indian state of Uttarakhand.
              </p>
              <p>
                The Uttaranchal University has been recognized by the University Grants Commission,
                Government of India under Section 2(f) and 12(B) of the UGC Act, 1956 and other
                statutory bodies of the State and the nation. Its lush green campus is situated on
                NH-72, Dehradun- India.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-3.5">
              {APPROVAL_BADGES.map((badge) => (
                <div
                  key={badge.id}
                  title={badge.label}
                  className="aspect-square bg-white rounded-[10px] border border-slate-100/90 shadow-[0_6px_22px_rgba(15,23,42,0.08)] p-2 sm:p-2.5 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(15,23,42,0.13)]"
                >
                  {badge.render()}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
