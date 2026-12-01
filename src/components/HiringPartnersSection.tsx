import type { ReactNode } from 'react';

interface RecruiterBadge {
  id: string;
  name: string;
  render: () => ReactNode;
}

function AmazonLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Amazon">
      <text
        x="80"
        y="40"
        textAnchor="middle"
        fontSize="26"
        fontWeight="800"
        letterSpacing="-0.5"
        fill="#111827"
        fontFamily="sans-serif"
      >
        amazon
      </text>
      <path
        d="M44 48c21 11 47 11 68 0"
        fill="none"
        stroke="#ff9900"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M105 46l8 1.2-4 7"
        fill="none"
        stroke="#ff9900"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AccentureLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Accenture">
      <path
        d="M89 16l13 5.2-13 5.2v-3l7-2.2-7-2.2V16Z"
        fill="#a100ff"
      />
      <text
        x="80"
        y="48"
        textAnchor="middle"
        fontSize="23"
        fontWeight="700"
        letterSpacing="-0.4"
        fill="#111827"
        fontFamily="sans-serif"
      >
        accenture
      </text>
    </svg>
  );
}

function InfosysLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Infosys - Navigate your next">
      <text
        x="80"
        y="40"
        textAnchor="middle"
        fontSize="26"
        fontWeight="500"
        letterSpacing="-0.6"
        fill="#007cc3"
        fontFamily="sans-serif"
      >
        Infosys
      </text>
      <text
        x="125"
        y="25"
        fontSize="8"
        fontWeight="700"
        fill="#007cc3"
        fontFamily="sans-serif"
      >
        ®
      </text>
      <text
        x="80"
        y="55"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="500"
        fill="#007cc3"
        fontFamily="sans-serif"
      >
        Navigate your next
      </text>
    </svg>
  );
}

function TcsLogo() {
  return (
    <svg
      viewBox="0 0 160 76"
      className="w-full h-full"
      role="img"
      aria-label="TCS - Tata Consultancy Services"
    >
      <defs>
        <linearGradient id="tcsGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="50%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <text
        x="43"
        y="47"
        textAnchor="middle"
        fontSize="25"
        fontWeight="800"
        fontStyle="italic"
        letterSpacing="-1"
        fill="url(#tcsGrad)"
        fontFamily="sans-serif"
      >
        tcs
      </text>
      <text x="74" y="31" fontSize="8" fontWeight="700" fill="#007cc3" fontFamily="sans-serif">
        TATA
      </text>
      <text x="74" y="40.5" fontSize="7.5" fontWeight="600" fill="#007cc3" fontFamily="sans-serif">
        CONSULTANCY
      </text>
      <text x="74" y="50" fontSize="7.5" fontWeight="600" fill="#007cc3" fontFamily="sans-serif">
        SERVICES
      </text>
    </svg>
  );
}

function CognizantLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Cognizant">
      <rect x="8" y="21" width="144" height="34" rx="4" fill="#eff4fb" />
      <text
        x="80"
        y="45"
        textAnchor="middle"
        fontSize="22.5"
        fontWeight="800"
        letterSpacing="-0.4"
        fill="#0033a0"
        fontFamily="sans-serif"
      >
        Cognizant
      </text>
    </svg>
  );
}

function CapgeminiLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Capgemini">
      <text
        x="71"
        y="45"
        textAnchor="middle"
        fontSize="21.5"
        fontWeight="600"
        fontStyle="italic"
        fill="#0070ad"
        fontFamily="Georgia, serif"
      >
        Capgemini
      </text>
      <path
        d="M134 28c6 5 9 9 9 13a5 5 0 0 1-9 3 5 5 0 0 1-9-3c0-4 3-8 9-13Z"
        fill="#12abdb"
      />
      <rect x="132.5" y="42" width="3" height="5" fill="#0070ad" />
    </svg>
  );
}

function WiproLogo() {
  const dots = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 * Math.PI) / 180;
    const colors = [
      '#2563eb',
      '#7c3aed',
      '#db2777',
      '#f97316',
      '#eab308',
      '#16a34a',
      '#06b6d4',
      '#4f46e5',
      '#ec4899',
      '#f59e0b',
      '#22c55e',
      '#0284c7',
    ];
    return {
      cx: 80 + Math.cos(angle) * 26,
      cy: 38 + Math.sin(angle) * 26,
      cxInner: 80 + Math.cos(angle + 0.15) * 19,
      cyInner: 38 + Math.sin(angle + 0.15) * 19,
      color: colors[i],
    };
  });

  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Wipro">
      {dots.map((d, idx) => (
        <g key={idx}>
          <circle cx={d.cx} cy={d.cy} r="2.7" fill={d.color} opacity="0.88" />
          <circle cx={d.cxInner} cy={d.cyInner} r="1.9" fill={d.color} opacity="0.7" />
        </g>
      ))}
      <rect x="52" y="29" width="56" height="18" rx="6" fill="#ffffff" fillOpacity="0.92" />
      <text
        x="80"
        y="43"
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill="#312e81"
        fontFamily="sans-serif"
      >
        wipro
      </text>
    </svg>
  );
}

function IciciBankLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="ICICI Bank">
      <ellipse cx="26" cy="39" rx="11" ry="11" fill="#f26522" />
      <ellipse cx="27" cy="39" rx="8" ry="8" fill="#b91c1c" />
      <circle cx="28.5" cy="33.5" r="1.8" fill="#ffffff" />
      <path d="M27.5 37l-2.5 9h3.2l2.5-9h-3.2Z" fill="#ffffff" />
      <text
        x="43"
        y="45"
        fontSize="18.5"
        fontWeight="800"
        fontStyle="italic"
        fill="#004a8f"
        fontFamily="sans-serif"
      >
        ICICI Bank
      </text>
    </svg>
  );
}

function CitibankLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Citibank">
      <path
        d="M36 27c8-7 21-7 29 0"
        fill="none"
        stroke="#ee1c25"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <text
        x="80"
        y="48"
        textAnchor="middle"
        fontSize="26"
        fontWeight="400"
        letterSpacing="-0.5"
        fill="#003b70"
        fontFamily="sans-serif"
      >
        citibank
      </text>
    </svg>
  );
}

function RelianceRetailLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Reliance Retail">
      <path
        d="M80 12c-8 0-13 5-13 11 0 5 4 9 10 10-3-2-4-5-2-8 2-3 5-4 8-3 4 1 6 5 5 9 4-2 6-5 6-9 0-6-6-10-14-10Z"
        fill="#0c2c6b"
      />
      <circle cx="80" cy="24" r="3" fill="#e11d1d" />
      <text
        x="80"
        y="48"
        textAnchor="middle"
        fontSize="20"
        fontWeight="900"
        fill="#e11d1d"
        fontFamily="sans-serif"
      >
        Reliance
      </text>
      <rect x="24" y="54" width="80" height="3.2" fill="#0c2c6b" />
      <text x="107" y="57.5" fontSize="8" fontWeight="800" fill="#0c2c6b" fontFamily="sans-serif">
        RETAIL
      </text>
    </svg>
  );
}

function DeloitteLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Deloitte">
      <text
        x="76"
        y="46"
        textAnchor="middle"
        fontSize="25"
        fontWeight="900"
        letterSpacing="-0.5"
        fill="#111827"
        fontFamily="sans-serif"
      >
        Deloitte
      </text>
      <circle cx="131" cy="43" r="3.4" fill="#86bc25" />
    </svg>
  );
}

function DecathlonLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Decathlon">
      <rect x="14" y="21" width="132" height="34" rx="2" fill="#007dbc" />
      <text
        x="80"
        y="44.5"
        textAnchor="middle"
        fontSize="18"
        fontWeight="900"
        letterSpacing="0.3"
        fill="#ffffff"
        fontFamily="sans-serif"
      >
        DECATHLON
      </text>
    </svg>
  );
}

function LenskartLogo() {
  return (
    <svg viewBox="0 0 160 76" className="w-full h-full" role="img" aria-label="Lenskart">
      <defs>
        <linearGradient id="lenskartGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="50%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <path
        d="M45 27c0-7 8-12 18-12 9 0 15 4 17 9 2-5 8-9 17-9 10 0 18 5 18 12 0 9-8 16-18 16-8 0-14-4-17-10-3 6-9 10-17 10-10 0-18-7-18-16Z"
        fill="none"
        stroke="url(#lenskartGrad)"
        strokeWidth="6.5"
      />
      <text
        x="80"
        y="61"
        textAnchor="middle"
        fontSize="16.5"
        fontWeight="800"
        fill="#1e293b"
        fontFamily="sans-serif"
      >
        lenskart
      </text>
    </svg>
  );
}

function HitachiLogo() {
  return (
    <svg
      viewBox="0 0 160 76"
      className="w-full h-full"
      role="img"
      aria-label="Hitachi - Inspire the Next"
    >
      <text
        x="80"
        y="37"
        textAnchor="middle"
        fontSize="20"
        fontWeight="900"
        letterSpacing="1.2"
        fill="#111827"
        fontFamily="sans-serif"
      >
        HITACHI
      </text>
      <rect x="115" y="42" width="12" height="2" fill="#dc2626" />
      <text
        x="80"
        y="55"
        textAnchor="middle"
        fontSize="13.5"
        fontWeight="700"
        fill="#111827"
        fontFamily="sans-serif"
      >
        Inspire the Next
      </text>
    </svg>
  );
}

const PROMINENT_RECRUITERS: RecruiterBadge[] = [
  { id: 'amazon', name: 'Amazon', render: () => <AmazonLogo /> },
  { id: 'accenture', name: 'Accenture', render: () => <AccentureLogo /> },
  { id: 'infosys', name: 'Infosys', render: () => <InfosysLogo /> },
  { id: 'tcs', name: 'TCS', render: () => <TcsLogo /> },
  { id: 'cognizant', name: 'Cognizant', render: () => <CognizantLogo /> },
  { id: 'capgemini', name: 'Capgemini', render: () => <CapgeminiLogo /> },
  { id: 'wipro', name: 'Wipro', render: () => <WiproLogo /> },
  { id: 'icici-bank', name: 'ICICI Bank', render: () => <IciciBankLogo /> },
  { id: 'citibank', name: 'Citibank', render: () => <CitibankLogo /> },
  { id: 'reliance-retail', name: 'Reliance Retail', render: () => <RelianceRetailLogo /> },
  { id: 'deloitte', name: 'Deloitte', render: () => <DeloitteLogo /> },
  { id: 'decathlon', name: 'Decathlon', render: () => <DecathlonLogo /> },
  { id: 'lenskart', name: 'Lenskart', render: () => <LenskartLogo /> },
  { id: 'hitachi', name: 'Hitachi', render: () => <HitachiLogo /> },
];

export function HiringPartnersSection() {
  return (
    <section id="ourlearner" className="py-12 lg:py-16 bg-white">
      <div className="container">
        <div className="text-center mb-8 lg:mb-10">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold uppercase tracking-[0.01em]">
            <span className="text-[#3e96cf]">PROMINENT RECRUITERS OF</span>{' '}
            <span className="text-[#bf0022]">UTTARANCHAL UNIVERSITY</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5 sm:gap-4">
          {PROMINENT_RECRUITERS.map((recruiter) => (
            <div
              key={recruiter.id}
              title={recruiter.name}
              className="bg-white rounded-[10px] border border-slate-100/90 shadow-[0_6px_22px_rgba(15,23,42,0.08)] h-[86px] sm:h-[94px] p-2.5 sm:p-3 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(15,23,42,0.13)]"
            >
              {recruiter.render()}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
