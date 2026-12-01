function HandshakeGreenIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="#5bb83c"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-14 h-14 shrink-0"
      aria-hidden="true"
    >
      <path d="M22 10v6M32 7v7M42 10v6" />
      <path d="M8 29 18 19l11 9-4 4c-2 2-5 2-7 0l-2-2" />
      <path d="M56 29 46 19 31 32" />
      <path d="m14 35 14 13c2 2 5 2 7 0l15-14" />
      <path d="m22 43 4 4M28 49l3 3M34 49l4-4M40 43l5-5" />
      <path d="M8 29v12l8-6M56 29v12l-8-6" />
    </svg>
  );
}

function SocialBondsBlueIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="#0b4c94"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-14 h-14 shrink-0"
      aria-hidden="true"
    >
      <circle cx="32" cy="34" r="6" />
      <circle cx="14" cy="18" r="4.5" />
      <circle cx="50" cy="14" r="5" />
      <circle cx="52" cy="40" r="4" />
      <circle cx="32" cy="54" r="4.5" />
      <circle cx="12" cy="46" r="4" />
      <path d="m17.5 21.5 10 8.5M46 17.5 36.5 29M48 39l-10-3M32 40v9.5M26.5 37.5l-11 6" />
    </svg>
  );
}

function ProblemSolvingBlueIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="#0b4c94"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-14 h-14 shrink-0"
      aria-hidden="true"
    >
      <path d="M24 14v-5M13 19l-3.5-3.5M9 31H4M55 31h5M51 19l3.5-3.5M40 14v-5" />
      <path d="M32 16c-9.5 0-16 7-16 15.5 0 5.5 3 10.5 7.5 13.5 1.3.9 2 2.4 2 4V52h13v-3c0-1.6.7-3.1 2-4 4.5-3 7.5-8 7.5-13.5C48 23 41.5 16 32 16Z" />
      <path d="M26 57h12M28 61h8" />
      <circle cx="32" cy="32" r="5" />
      <path d="M32 23v3M32 38v3M23 32h3M38 32h3" />
    </svg>
  );
}

function PedagogicalGreenIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="#5bb83c"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-14 h-14 shrink-0"
      aria-hidden="true"
    >
      <circle cx="32" cy="17" r="6" />
      <path d="M19 35c0-6 5.8-10 13-10s13 4 13 10" />
      <path d="m14 42 1.8 3.6 4 .6-2.9 2.8.7 4L14 51l-3.6 2 .7-4-2.9-2.8 4-.6Z" />
      <path d="m32 39 2 4.1 4.5.7-3.2 3.1.8 4.4-4.1-2.1-4.1 2.1.8-4.4-3.2-3.1 4.5-.7Z" />
      <path d="m50 42 1.8 3.6 4 .6-2.9 2.8.7 4L50 51l-3.6 2 .7-4-2.9-2.8 4-.6Z" />
    </svg>
  );
}

const DISTANCE_PILLARS = [
  {
    id: 'engagement',
    title: 'ENGAGEMENT',
    description:
      'Our dedicated faculty and regular forums offer top-tier support and mentorship to help you succeed.',
    Icon: HandshakeGreenIcon,
  },
  {
    id: 'social-bonds',
    title: 'SOCIAL BONDS',
    description:
      'We build a trusting, caring relationship to foster a learning environment for constructive participant conversations.',
    Icon: SocialBondsBlueIcon,
  },
  {
    id: 'problem-solving',
    title: 'PROBLEM SOLVING',
    description:
      "Uttaranchal University's online programs teach analytical skills to solve real-life problems and enhance projects.",
    Icon: ProblemSolvingBlueIcon,
  },
  {
    id: 'pedagogical-effectiveness',
    title: 'PEDAGOGICAL EFFECTIVENESS',
    description:
      'Our online programs, created by experienced faculty, blend activities and resources to engage your learning.',
    Icon: PedagogicalGreenIcon,
  },
];

export function DistanceApproachSection() {
  return (
    <section
      id="distance-approach"
      aria-label="What Drives Our Approach to Online Learning"
      className="pt-2 pb-12 lg:pb-16 bg-white"
    >
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-8 lg:mb-10">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-medium uppercase tracking-wide leading-tight text-[#222222]">
            <span className="block">WHAT DRIVES OUR</span>
            <span className="block">
              APPROACH TO <span className="text-[#5bb83c]">ONLINE LEARNING</span>
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {DISTANCE_PILLARS.map(({ id, title, description, Icon }) => (
            <div
              key={id}
              className="bg-[#f7f7f7] px-6 py-6 sm:px-7 sm:py-7 flex items-center gap-5"
            >
              <Icon />
              <div className="min-w-0">
                <h3 className="text-base sm:text-[18px] font-medium uppercase text-[#222222] tracking-wide mb-1.5">
                  {title}
                </h3>
                <p className="text-sm text-[#374151] leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
