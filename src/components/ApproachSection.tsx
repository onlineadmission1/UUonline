function PedagogicalIcon() {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-20 h-20 text-[#b4b8bf]"
      aria-hidden="true"
    >
      <circle cx="40" cy="20" r="8.5" />
      <path d="M23 43c0-7.8 7.6-13 17-13s17 5.2 17 13" />
      <path d="m17 52 2.4 4.8 5.3.8-3.8 3.7.9 5.3L17 64l-4.8 2.6.9-5.3-3.8-3.7 5.3-.8Z" />
      <path d="m40 47 2.8 5.6 6.2.9-4.5 4.4 1.1 6.1L40 61l-5.6 3 1.1-6.1-4.5-4.4 6.2-.9Z" />
      <path d="m63 52 2.4 4.8 5.3.8-3.8 3.7.9 5.3L63 64l-4.8 2.6.9-5.3-3.8-3.7 5.3-.8Z" />
    </svg>
  );
}

function EngagementIcon() {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-20 h-20 text-[#b4b8bf]"
      aria-hidden="true"
    >
      <path d="M12 42a28 28 0 0 1 56 0" strokeDasharray="3.5 4.5" />
      <circle cx="40" cy="27" r="5" />
      <path d="M32 42c0-4.2 3.6-7 8-7s8 2.8 8 7" />
      <circle cx="24" cy="30" r="4" />
      <path d="M17.5 42c0-3.5 2.9-5.8 6.5-5.8s6.5 2.3 6.5 5.8" />
      <circle cx="56" cy="30" r="4" />
      <path d="M49.5 42c0-3.5 2.9-5.8 6.5-5.8s6.5 2.3 6.5 5.8" />
      <path d="M15 47h50v4H15z" />
      <rect x="13" y="55" width="9" height="16" rx="1.5" />
      <path d="M22 57h17c3.5 0 6 2 6 4.8h-9" />
      <path d="M22 68h26.5c4.2 0 7.8-2.2 12-5.8 2.2-1.8 4.8-1.4 6 .4 1.1 1.7.4 4-1.5 5.6C59.5 72.8 54 74 47 74H22" />
    </svg>
  );
}

function ProblemSolvingIcon() {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-20 h-20 text-[#b4b8bf]"
      aria-hidden="true"
    >
      <path d="M40 13c-10.5 0-19 8.1-19 18.2 0 6.5 3.4 12.1 8.8 15.4 1.7 1.1 2.7 2.9 2.7 4.9V54h15v-2.5c0-2 1-3.8 2.7-4.9 5.4-3.3 8.8-8.9 8.8-15.4C59 21.1 50.5 13 40 13Z" />
      <path d="M33 60h14" />
      <path d="M35.5 66h9" />
      <circle cx="40" cy="31" r="6" />
      <path d="M40 21v4M40 37v4M30 31h4M46 31h4M33 24l2.8 2.8M44.2 35.2 47 38M47 24l-2.8 2.8M35.8 35.2 33 38" />
    </svg>
  );
}

function SocialBondsIcon() {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-20 h-20 text-[#b4b8bf]"
      aria-hidden="true"
    >
      <circle cx="22" cy="24" r="6.5" />
      <path d="M11 45c0-5.8 4.9-10 11-10s11 4.2 11 10" />
      <circle cx="58" cy="24" r="6.5" />
      <path d="M47 45c0-5.8 4.9-10 11-10s11 4.2 11 10" />
      <circle cx="40" cy="46" r="6.5" />
      <path d="M27 67c0-6.2 5.8-10.5 13-10.5s13 4.3 13 10.5" />
      <path d="M31 23c5.5-4 12.5-4 18 0" strokeDasharray="3 4" />
    </svg>
  );
}

const APPROACH_PILLARS = [
  {
    id: 'pedagogical-effectiveness',
    title: 'PEDAGOGICAL EFFECTIVENESS',
    description:
      'Led by experienced members of faculty, the Online programs are carefully designed and crafted mixing a wide variety of activities and relevant resources, and hence engage you into a proactive and effective learning journey.',
    Icon: PedagogicalIcon,
  },
  {
    id: 'engagement',
    title: 'ENGAGEMENT',
    description:
      'Whether through teams of dedicated members of faculty or through regular synchronized events and exchange forums, we provide you with the best support and mentorship.',
    Icon: EngagementIcon,
  },
  {
    id: 'problem-solving',
    title: 'PROBLEM SOLVING',
    description:
      'Online programs at Uttaranchal University nurture you to develop the analytical skills required to be applied to real life problems, add value to your projects and organisation.',
    Icon: ProblemSolvingIcon,
  },
  {
    id: 'social-bonds',
    title: 'SOCIAL BONDS',
    description:
      'At Uttaranchal University, we believe that learning comes to a large extent from sharing insights and amalgamating different outlooks. We ensure that learning environment lends itself to constructive conversation between participants and symbiotic relationships based on trust and care.',
    Icon: SocialBondsIcon,
  },
];

export function ApproachSection() {
  return (
    <section
      id="online-learning-approach"
      aria-label="What Drives Our Approach To Online Learning"
      className="py-12 lg:py-16 bg-white"
    >
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold uppercase tracking-wide leading-tight">
            <span className="block text-[#3c92cf]">WHAT DRIVES OUR APPROACH</span>
            <span className="block text-[#c9001a]">TO ONLINE LEARNING</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {APPROACH_PILLARS.map(({ id, title, description, Icon }) => (
            <div
              key={id}
              className="bg-white rounded-lg border border-slate-200/80 shadow-[0_4px_18px_rgba(15,23,42,0.08)] p-6 sm:p-7 flex flex-col justify-between min-h-[250px]"
            >
              <div>
                <h3 className="text-base sm:text-[18px] font-bold uppercase text-[#111827] tracking-tight mb-3">
                  {title}
                </h3>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#222222]">
                  {description}
                </p>
              </div>
              <div className="flex justify-end mt-4">
                <Icon />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
