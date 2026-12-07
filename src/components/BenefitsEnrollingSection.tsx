import type { ModalSource } from './LeadModal';

interface BenefitsEnrollingSectionProps {
  onOpenModal: (source: ModalSource, preselectedCourse?: string) => void;
}

function LiveClassesIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-10 h-10 shrink-0 text-[#111827]"
      aria-hidden="true"
    >
      <rect x="6" y="6" width="36" height="23" rx="2" />
      <circle cx="17.5" cy="14.5" r="3" />
      <path d="M12.5 24c0-2.6 2.2-4.5 5-4.5s5 1.9 5 4.5" />
      <circle cx="31.5" cy="16" r="5.5" />
      <polygon points="30,13.8 34,16 30,18.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="35" r="2.2" />
      <path d="M8.5 42c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5" />
      <circle cx="24" cy="35" r="2.2" />
      <path d="M20.5 42c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5" />
      <circle cx="36" cy="35" r="2.2" />
      <path d="M32.5 42c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5" />
    </svg>
  );
}

function CareerAssistanceIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-10 h-10 shrink-0 text-[#111827]"
      aria-hidden="true"
    >
      {[10, 22, 34].map((y, rowIdx) =>
        [13, 24, 35].map((x, colIdx) => (
          <g key={`${rowIdx}-${colIdx}`}>
            <circle cx={x} cy={y} r="2.3" fill="currentColor" stroke="none" />
            <path d={`M${x - 3.6} ${y + 7.2}c0-2 1.6-3.5 3.6-3.5s3.6 1.5 3.6 3.5Z`} fill="currentColor" stroke="none" />
          </g>
        ))
      )}
    </svg>
  );
}

function EmployerRatingsIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-10 h-10 shrink-0 text-[#111827]"
      aria-hidden="true"
    >
      <circle cx="24" cy="12" r="5" />
      <path d="M13 27c0-5 4.8-8.5 11-8.5s11 3.5 11 8.5" />
      <path d="m11 33 1.4 2.9 3.2.5-2.3 2.2.5 3.2-2.8-1.5-2.8 1.5.5-3.2-2.3-2.2 3.2-.5Z" />
      <path d="m24 30 1.6 3.2 3.5.5-2.5 2.4.6 3.5L24 38l-3.2 1.6.6-3.5-2.5-2.4 3.5-.5Z" />
      <path d="m37 33 1.4 2.9 3.2.5-2.3 2.2.5 3.2-2.8-1.5-2.8 1.5.5-3.2-2.3-2.2 3.2-.5Z" />
    </svg>
  );
}

function DigitalLmsIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-10 h-10 shrink-0 text-[#111827]"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="11" />
      <path d="M16 20c2.2 0 3.2 1.8 4.8 1.8 1.5 0 2.5-2.2 4.5-2 1.8.2 2.2 2.5 4.2 2.2 1.4-.2 2.4-1.2 3.8-1" />
      <path d="M15.5 27.5c2.4-.5 3.8.8 5.2 2.2 1.4 1.3 3.4.5 4.8-.8 1.3-1.2 3-1 5-.2" />
      <ellipse cx="24" cy="24" rx="20" ry="7.5" transform="rotate(-28 24 24)" />
      <ellipse cx="24" cy="24" rx="20" ry="7.5" transform="rotate(28 24 24)" />
    </svg>
  );
}

const BENEFIT_ITEMS = [
  {
    id: 'live-classes',
    label: 'Live Classes by Faculty Members of International Repute',
    Icon: LiveClassesIcon,
  },
  {
    id: 'career-assistance',
    label: 'Career Assistance & Exclusive Industry Experts Session',
    Icon: CareerAssistanceIcon,
  },
  {
    id: 'employer-ratings',
    label: 'Exemplary Employer Ratings of Various Programs',
    Icon: EmployerRatingsIcon,
  },
  {
    id: 'digital-lms',
    label: 'Advanced LMS with Digital Library Access',
    Icon: DigitalLmsIcon,
  },
];

export function BenefitsEnrollingSection({ onOpenModal }: BenefitsEnrollingSectionProps) {
  return (
    <section
      id="benefits-enrolling"
      aria-label="Benefits of Enrolling at Uttaranchal University"
      className="relative overflow-hidden bg-white border-y border-slate-200/70"
    >
      {/* Desktop Right-Side Photograph with Seamless Left Gradient Fade */}
      <div className="hidden lg:block absolute inset-y-0 right-0 w-[62%] pointer-events-none">
        <img
          src="/src/assets/images/enrolling_benefits_photo.webp"
          alt="Student learning on laptop at Online Uttaranchal University"
          width={1100}
          height={821}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#eaedf0] via-[#eaedf0]/90 via-28% to-transparent" />
      </div>

      {/* Left Textured Backdrop & Sweeping Curved Bottom Edge (Desktop) */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-y-0 left-0 w-[52%] bg-gradient-to-br from-[#e3e6ea] via-[#eceef1] to-[#f4f5f7] pointer-events-none"
      />

      {/* Subtle decorative curved arc along the bottom matching reference */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="hidden lg:block absolute bottom-0 left-0 w-full h-20 pointer-events-none z-10"
      >
        <path
          d="M0,10 C180,105 560,115 920,62 C1140,30 1320,40 1440,72 L1440,120 L0,120 Z"
          fill="#ffffff"
          fillOpacity="0.88"
        />
        <path
          d="M0,10 C180,105 560,115 920,62 C1140,30 1320,40 1440,72"
          fill="none"
          stroke="#9aa1ab"
          strokeWidth="2"
        />
      </svg>

      {/* Main Content Container */}
      <div className="relative z-20 container py-10 sm:py-12 lg:py-14 bg-[#eceef1] lg:bg-transparent">
        <div className="max-w-[540px]">
          <h2 className="text-[34px] sm:text-[44px] lg:text-[50px] font-black uppercase leading-[1.03] tracking-tight bg-gradient-to-r from-[#df0000] via-[#701645] to-[#083b78] bg-clip-text text-transparent">
            BENEFITS OF
            <br />
            ENROLLING
          </h2>

          <p className="mt-1 text-base sm:text-xl lg:text-[22px] font-extrabold uppercase tracking-wide bg-gradient-to-r from-[#df0000] via-[#5d1a4c] to-[#083b78] bg-clip-text text-transparent">
            @UTTARANCHAL UNIVERSITY
          </p>

          <p className="mt-3.5 text-sm sm:text-[15px] leading-relaxed text-[#1f2937]">
            With our <strong className="font-bold text-black">UGC-Entitled</strong> Online Degree
            Programs, you get the best of both worlds – the comfort and flexibility of{' '}
            <strong className="font-bold text-black">Online Education</strong>, along with the
            equivalence of an on-campus, conventional degree.
          </p>

          <div className="my-5 h-[1.5px] w-full bg-[#c9001a]" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
            {BENEFIT_ITEMS.map(({ id, label, Icon }) => (
              <div key={id} className="flex items-start gap-3">
                <Icon />
                <p className="text-[13px] sm:text-sm font-medium leading-snug text-[#111827]">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 lg:mt-8 flex justify-center sm:justify-center lg:pl-10">
            <button
              type="button"
              onClick={() => onOpenModal('applyModal')}
              className="inline-flex items-center justify-center rounded-md bg-[#cc0000] hover:bg-[#a60000] text-white font-extrabold text-sm sm:text-base uppercase tracking-wide px-9 py-3 shadow-md transition-colors cursor-pointer"
            >
              APPLY NOW
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Photo Strip */}
      <div className="block lg:hidden relative h-64 sm:h-80 w-full overflow-hidden">
        <img
          src="/src/assets/images/enrolling_benefits_photo.webp"
          alt="Student learning on laptop at Online Uttaranchal University"
          width={1100}
          height={821}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#eceef1] to-transparent" />
      </div>
    </section>
  );
}
